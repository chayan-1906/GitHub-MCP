import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../../server";
import { tools } from "../../../utils/constants";
import { TSearchRepositoryItem } from "../../../types/search";
import { buildQuery, search } from "../../../services/Search";
import { getGitHubAccessToken } from "../../../services/OAuth";

const searchRepositories = async (accessToken: string, query: string, perPage: number, currentPage: number, owner?: string, sort?: string) => {
    const {total_count, incomplete_results, items} = await search<TSearchRepositoryItem>(accessToken, 'repositories', buildQuery(query, owner), perPage, currentPage, sort);

    return {
        totalCount: total_count,
        incompleteResults: incomplete_results,
        items: items.map((item: TSearchRepositoryItem) => ({
            repository: item.full_name,
            description: item.description,
            isPrivate: item.private,
            stars: item.stargazers_count,
            forks: item.forks_count,
            language: item.language,
            topics: item.topics,
            updatedAt: item.updated_at,
            url: item.html_url,
        })),
    };
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.searchRepositories;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                query: z.string().min(1).describe(toolConfig.parameters.find(p => p.name === 'query')?.techDescription || ''),
                owner: z.string().optional().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                sort: z.enum(['stars', 'forks', 'updated']).optional().describe(toolConfig.parameters.find(p => p.name === 'sort')?.techDescription || ''),
                perPage: z.number().min(1).max(100).default(30).describe(toolConfig.parameters.find(p => p.name === 'perPage')?.techDescription || ''),
                currentPage: z.number().min(1).default(1).describe(toolConfig.parameters.find(p => p.name === 'currentPage')?.techDescription || ''),
            },
            annotations: {readOnlyHint: true},
        },
        async ({query, owner, sort, perPage, currentPage}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) return {content};

            try {
                const results = await searchRepositories(accessToken, query, perPage, currentPage, owner, sort);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(results, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                sendError(transport, new Error(`Failed to search repositories: ${error}`), tools.searchRepositories.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to search repositories ❌: ${error.message}`,
                        },
                    ],
                };
            }
        },
    );
}
