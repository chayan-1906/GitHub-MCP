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

const updateLabel = async (accessToken: string, owner: string, repository: string, labelName: string, newLabelName?: string, color?: string, description?: string) => {
    const payload: {
        new_name?: string;
        color?: string;
        description?: string;
    } = {};

    if (newLabelName) payload.new_name = newLabelName;
    // GitHub wants the color without the leading #
    if (color) payload.color = color.replace('#', '');
    if (description !== undefined) payload.description = description;

    const {data} = await axios.patch<ILabel>(apis.updateLabelApi(owner, repository, labelName), payload, buildHeader(accessToken));

    return {
        id: data.id,
        name: data.name,
        color: data.color,
        description: data.description,
    };
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.updateLabel;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                owner: z.string().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                labelName: z.string().min(1).describe(toolConfig.parameters.find(p => p.name === 'labelName')?.techDescription || ''),
                newLabelName: z.string().min(1).optional().describe(toolConfig.parameters.find(p => p.name === 'newLabelName')?.techDescription || ''),
                color: z.string().regex(/^#?[0-9a-fA-F]{6}$/).optional().describe(toolConfig.parameters.find(p => p.name === 'color')?.techDescription || ''),
                description: z.string().max(100).optional().describe(toolConfig.parameters.find(p => p.name === 'description')?.techDescription || ''),
            },
            annotations: {destructiveHint: true},
        },
        async ({owner, repository, labelName, newLabelName, color, description}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) {
                return {content};
            }

            try {
                const label = await updateLabel(accessToken, owner, repository, labelName, newLabelName, color, description);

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
                sendError(transport, new Error(`Failed to update label: ${message}`), tools.updateLabel.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to update label ❌: ${message}`,
                        },
                    ],
                };
            }
        },
    );
}
