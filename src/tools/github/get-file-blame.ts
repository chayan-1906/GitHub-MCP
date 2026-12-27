import { z } from "zod";
import axios from "axios";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../server";
import { tools } from "../../utils/constants";
import { apis, buildHeader } from "../../utils/apis";
import { getGitHubErrorMessage } from "../../utils/errors";
import { getGitHubAccessToken } from "../../services/OAuth";
import { IBlameRange, IBlameResponse } from "../../types/blame";

// more code than this would make the answer too long
const maxLinesWithCode = 300;

const blameQuery = `
    query ($owner: String!, $repository: String!, $branch: String!, $filePath: String!, $file: String!) {
        repository(owner: $owner, name: $repository) {
            object(expression: $branch) {
                ... on Commit {
                    blame(path: $filePath) {
                        ranges {
                            startingLine
                            endingLine
                            commit { oid messageHeadline committedDate url author { name user { login } } }
                        }
                    }
                }
            }
            file: object(expression: $file) {
                ... on Blob { text isTruncated }
            }
        }
    }
`;

const getFileBlame = async (accessToken: string, owner: string, repository: string, filePath: string, branch: string, startLine: number, endLine?: number) => {
    if (endLine && endLine < startLine) {
        throw new Error('endLine must not be smaller than startLine');
    }

    const {data: {data, errors}} = await axios.post<IBlameResponse>(
        apis.graphqlApi(),
        {query: blameQuery, variables: {owner, repository, branch, filePath, file: `${branch}:${filePath}`}},
        buildHeader(accessToken),
    );
    if (errors?.length) {
        throw new Error(errors.map(({message}: { message: string; }) => message).join('. '));
    }

    const ranges: IBlameRange[] | undefined = data?.repository?.object?.blame?.ranges;
    if (!ranges) {
        throw new Error(`Branch "${branch}" not found`);
    }
    if (!ranges.length) {
        throw new Error(`"${filePath}" is empty or is not a file on branch "${branch}"`);
    }

    const totalLines: number = ranges[ranges.length - 1].endingLine;
    const lastLine: number = Math.min(endLine ?? totalLines, totalLines);
    if (startLine > totalLines) {
        throw new Error(`The file has only ${totalLines} lines`);
    }

    const file = data?.repository?.file;
    const codeLines: string[] | null = file?.text && !file.isTruncated && lastLine - startLine < maxLinesWithCode ? file.text.split(/\r?\n/) : null;

    return {
        filePath,
        totalLines,
        ...(!codeLines && {note: `The code is only included for text files, and when ${maxLinesWithCode} lines or fewer are shown. Use startLine and endLine`}),
        changes: ranges
            .filter(({startingLine, endingLine}: IBlameRange) => endingLine >= startLine && startingLine <= lastLine)
            .map(({startingLine, endingLine, commit}: IBlameRange) => {
                const from: number = Math.max(startingLine, startLine);
                const to: number = Math.min(endingLine, lastLine);

                return {
                    lines: `${from}-${to}`,
                    author: commit.author?.user?.login ?? commit.author?.name ?? 'unknown',
                    date: commit.committedDate,
                    message: commit.messageHeadline,
                    commitSha: commit.oid,
                    url: commit.url,
                    ...(codeLines && {code: codeLines.slice(from - 1, to).join('\n')}),
                };
            }),
    };
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.getFileBlame;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                owner: z.string().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                filePath: z.string().min(1).describe(toolConfig.parameters.find(p => p.name === 'filePath')?.techDescription || ''),
                branch: z.string().default('HEAD').describe(toolConfig.parameters.find(p => p.name === 'branch')?.techDescription || ''),
                startLine: z.number().min(1).default(1).describe(toolConfig.parameters.find(p => p.name === 'startLine')?.techDescription || ''),
                endLine: z.number().min(1).optional().describe(toolConfig.parameters.find(p => p.name === 'endLine')?.techDescription || ''),
            },
            annotations: {readOnlyHint: true},
        },
        async ({owner, repository, filePath, branch, startLine, endLine}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) {
                return {content};
            }

            try {
                const blame = await getFileBlame(accessToken, owner, repository, filePath, branch, startLine, endLine);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(blame, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                const message: string = getGitHubErrorMessage(error);
                sendError(transport, new Error(`Failed to see who changed the file: ${message}`), tools.getFileBlame.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to see who changed the file ❌: ${message}`,
                        },
                    ],
                };
            }
        },
    );
}
