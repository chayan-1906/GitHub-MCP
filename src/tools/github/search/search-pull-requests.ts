import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../../server";
import { tools } from "../../../utils/constants";
import { getGitHubAccessToken } from "../../../services/OAuth";
import { searchIssuesOrPullRequests } from "../../../services/Search";

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.searchPRs;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                query: z.string().min(1).describe(toolConfig.parameters.find(p => p.name === 'query')?.techDescription || ''),
                owner: z.string().optional().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().optional().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                sort: z.enum(['created', 'updated', 'comments']).optional().describe(toolConfig.parameters.find(p => p.name === 'sort')?.techDescription || ''),
                perPage: z.number().min(1).max(100).default(30).describe(toolConfig.parameters.find(p => p.name === 'perPage')?.techDescription || ''),
                currentPage: z.number().min(1).default(1).describe(toolConfig.parameters.find(p => p.name === 'currentPage')?.techDescription || ''),
            },
            annotations: {readOnlyHint: true},
        },
        async ({query, owner, repository, sort, perPage, currentPage}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) return {content};

            try {
                const results = await searchIssuesOrPullRequests(accessToken, 'is:pr', query, perPage, currentPage, owner, repository, sort);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(results, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                sendError(transport, new Error(`Failed to search pull requests: ${error}`), tools.searchPRs.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to search pull requests ❌: ${error.message}`,
                        },
                    ],
                };
            }
        },
    );
}
