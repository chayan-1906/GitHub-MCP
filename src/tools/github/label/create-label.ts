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

const createLabel = async (accessToken: string, owner: string, repository: string, labelName: string, color: string, description?: string) => {
    const payload: {
        name: string;
        color: string;
        description?: string;
    } = {
        name: labelName,
        // GitHub wants the color without the leading #
        color: color.replace('#', ''),
    };

    if (description) {
        payload.description = description;
    }

    const {data} = await axios.post<ILabel>(apis.createLabelApi(owner, repository), payload, buildHeader(accessToken));

    return {
        id: data.id,
        name: data.name,
        color: data.color,
        description: data.description,
    };
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.createLabel;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                owner: z.string().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                labelName: z.string().min(1).describe(toolConfig.parameters.find(p => p.name === 'labelName')?.techDescription || ''),
                color: z.string().regex(/^#?[0-9a-fA-F]{6}$/).describe(toolConfig.parameters.find(p => p.name === 'color')?.techDescription || ''),
                description: z.string().max(100).optional().describe(toolConfig.parameters.find(p => p.name === 'description')?.techDescription || ''),
            },
            annotations: {destructiveHint: false},
        },
        async ({owner, repository, labelName, color, description}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) {
                return {content};
            }

            try {
                const label = await createLabel(accessToken, owner, repository, labelName, color, description);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(label, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                const message = getGitHubErrorMessage(error);
                sendError(transport, new Error(`Failed to create label: ${message}`), tools.createLabel.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to create label ❌: ${message}`,
                        },
                    ],
                };
            }
        },
    );
}
