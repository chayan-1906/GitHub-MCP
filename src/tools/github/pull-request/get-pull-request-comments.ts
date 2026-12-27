import { z } from "zod";
import axios from "axios";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../../server";
import { tools } from "../../../utils/constants";
import { apis, buildHeader } from "../../../utils/apis";
import { getGitHubAccessToken } from "../../../services/OAuth";
import { IIssueComment, IPullRequestCodeComment } from "../../../types";

const getAllPages = async <T>(accessToken: string, getUrl: (perPage: number, page: number) => string): Promise<T[]> => {
    const items: T[] = [];
    const perPage = 100;

    for (let page = 1; ; page++) {
        const {data} = await axios.get<T[]>(getUrl(perPage, page), buildHeader(accessToken));
        items.push(...data);
        if (data.length < perPage) return items;
    }
}

const getPullRequestComments = async (accessToken: string, owner: string, repository: string, prNumber: number) => {
    const [conversationComments, codeComments] = await Promise.all([
        getAllPages<IIssueComment>(accessToken, (perPage: number, page: number) => apis.issueCommentsApi(owner, repository, prNumber, perPage, page)),
        getAllPages<IPullRequestCodeComment>(accessToken, (perPage: number, page: number) => apis.pullRequestCodeCommentsApi(owner, repository, prNumber, perPage, page)),
    ]);

    const formatComment = ({id, user, body, created_at, html_url}: IIssueComment | IPullRequestCodeComment) => ({
        id,
        author: user?.login ?? 'ghost',
        body,
        createdAt: created_at,
        url: html_url,
    });

    // a reply has the id of the first comment of its thread
    const threads = new Map<number, IPullRequestCodeComment[]>();
    codeComments.forEach((comment: IPullRequestCodeComment) => {
        const threadId: number = comment.in_reply_to_id ?? comment.id;
        threads.set(threadId, [...(threads.get(threadId) ?? []), comment]);
    });

    return {
        totalComments: conversationComments.length + codeComments.length,
        conversation: conversationComments.map(formatComment),
        codeThreads: Array.from(threads, ([threadId, comments]: [number, IPullRequestCodeComment[]]) => ({
            threadId,
            file: comments[0].path,
            line: comments[0].line ?? comments[0].original_line ?? null,
            isOutdated: !comments[0].line && !!comments[0].original_line,
            code: comments[0].diff_hunk,
            comments: comments.map(formatComment),
        })),
    };
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.getPRComments;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                owner: z.string().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                prNumber: z.number().min(1).describe(toolConfig.parameters.find(p => p.name === 'prNumber')?.techDescription || ''),
            },
            annotations: {readOnlyHint: true},
        },
        async ({owner, repository, prNumber}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) return {content};

            try {
                const comments = await getPullRequestComments(accessToken, owner, repository, prNumber);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(comments, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                sendError(transport, new Error(`Failed to get pull request comments: ${error}`), tools.getPRComments.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to get pull request comments ❌: ${error.message}`,
                        },
                    ],
                };
            }
        },
    );
}
