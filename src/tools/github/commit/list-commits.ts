import { z } from "zod";
import axios from "axios";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../../server";
import { tools } from "../../../utils/constants";
import { ICommitListItem } from "../../../types";
import { apis, buildHeader } from "../../../utils/apis";
import { getGitHubAccessToken } from "../../../services/OAuth";

const listCommits = async (accessToken: string, owner: string, repository: string, branch: string, perPage: number, currentPage: number) => {
    const commits = await axios.get<ICommitListItem[]>(apis.listCommitsApi(owner, repository, branch, perPage, currentPage), buildHeader(accessToken));

    return commits.data.map(({sha, commit, html_url}: ICommitListItem) => ({
        sha,
        message: commit.message,
        author: commit.author?.name ?? '',
        date: commit.author?.date ?? null,
        url: html_url,
    }));
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.listCommits;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                owner: z.string().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                branch: z.string().default('HEAD').describe(toolConfig.parameters.find(p => p.name === 'branch')?.techDescription || ''),
                perPage: z.number().min(1).max(100).default(30).describe(toolConfig.parameters.find(p => p.name === 'perPage')?.techDescription || ''),
                currentPage: z.number().min(1).default(1).describe(toolConfig.parameters.find(p => p.name === 'currentPage')?.techDescription || ''),
            },
            annotations: {readOnlyHint: true},
        },
        async ({owner, repository, branch, perPage, currentPage}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) return {content};

            try {
                const commits = await listCommits(accessToken, owner, repository, branch, perPage, currentPage);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(commits, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                sendError(transport, new Error(`Failed to list commits: ${error}`), tools.listCommits.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to list commits ❌: ${error.message}`,
                        },
                    ],
                };
            }
        },
    );
}
