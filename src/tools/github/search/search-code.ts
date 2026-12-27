import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../../server";
import { tools } from "../../../utils/constants";
import { ISearchCodeItem } from "../../../types/search";
import { buildQuery, search } from "../../../services/Search";
import { getGitHubAccessToken } from "../../../services/OAuth";

const searchCode = async (accessToken: string, query: string, perPage: number, currentPage: number, owner?: string, repository?: string) => {
    const {total_count, incomplete_results, items} = await search<ISearchCodeItem>(accessToken, 'code', buildQuery(query, owner, repository), perPage, currentPage);

    return {
        totalCount: total_count,
        incompleteResults: incomplete_results,
        items: items.map((item: ISearchCodeItem) => ({
            repository: item.repository.full_name,
            path: item.path,
            matches: (item.text_matches || []).map(({fragment}: { fragment: string }) => fragment),
            url: item.html_url,
        })),
    };
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.searchCode;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                query: z.string().min(1).describe(toolConfig.parameters.find(p => p.name === 'query')?.techDescription || ''),
                owner: z.string().optional().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().optional().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                perPage: z.number().min(1).max(100).default(30).describe(toolConfig.parameters.find(p => p.name === 'perPage')?.techDescription || ''),
                currentPage: z.number().min(1).default(1).describe(toolConfig.parameters.find(p => p.name === 'currentPage')?.techDescription || ''),
            },
            annotations: {readOnlyHint: true},
        },
        async ({query, owner, repository, perPage, currentPage}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) return {content};

            try {
                const results = await searchCode(accessToken, query, perPage, currentPage, owner, repository);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(results, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                sendError(transport, new Error(`Failed to search code: ${error}`), tools.searchCode.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to search code ❌: ${error.message}`,
                        },
                    ],
                };
            }
        },
    );
}
