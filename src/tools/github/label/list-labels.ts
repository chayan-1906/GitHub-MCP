import { z } from "zod";
import axios from "axios";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../../server";
import { ILabel } from "../../../types/label";
import { tools } from "../../../utils/constants";
import { apis, buildHeader } from "../../../utils/apis";
import { getGitHubErrorMessage } from "../../../utils/errors";
import { getGitHubAccessToken } from "../../../services/OAuth";

const listLabels = async (accessToken: string, owner: string, repository: string, perPage: number, currentPage: number) => {
    const {data} = await axios.get<ILabel[]>(apis.listLabelsApi(owner, repository, perPage, currentPage), buildHeader(accessToken));

    return data.map(({id, name, color, description, default: isDefault}: ILabel) => ({
        id,
        name,
        color,
        description,
        isDefault,
    }));
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.listLabels;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                owner: z.string().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                perPage: z.number().min(1).max(100).default(100).describe(toolConfig.parameters.find(p => p.name === 'perPage')?.techDescription || ''),
                currentPage: z.number().min(1).default(1).describe(toolConfig.parameters.find(p => p.name === 'currentPage')?.techDescription || ''),
            },
            annotations: {readOnlyHint: true},
        },
        async ({owner, repository, perPage, currentPage}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) {
                return {content};
            }

            try {
                const labels = await listLabels(accessToken, owner, repository, perPage, currentPage);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(labels, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                const message = getGitHubErrorMessage(error);
                sendError(transport, new Error(`Failed to list labels: ${message}`), tools.listLabels.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to list labels ❌: ${message}`,
                        },
                    ],
                };
            }
        },
    );
}
