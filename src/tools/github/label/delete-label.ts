import { z } from "zod";
import axios from "axios";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../../server";
import { tools } from "../../../utils/constants";
import { apis, buildHeader } from "../../../utils/apis";
import { getGitHubErrorMessage } from "../../../utils/errors";
import { getGitHubAccessToken } from "../../../services/OAuth";

const deleteLabel = async (accessToken: string, owner: string, repository: string, labelName: string) => {
    await axios.delete(apis.deleteLabelApi(owner, repository, labelName), buildHeader(accessToken));

    return {
        repository: `${owner}/${repository}`,
        labelName,
        message: `Label ${labelName} has been deleted ✅`,
    };
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.deleteLabel;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                owner: z.string().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                labelName: z.string().min(1).describe(toolConfig.parameters.find(p => p.name === 'labelName')?.techDescription || ''),
            },
            annotations: {destructiveHint: true},
        },
        async ({owner, repository, labelName}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) {
                return {content};
            }

            try {
                const response = await deleteLabel(accessToken, owner, repository, labelName);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(response, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                const message = getGitHubErrorMessage(error);
                sendError(transport, new Error(`Failed to delete label: ${message}`), tools.deleteLabel.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to delete label ❌: ${message}`,
                        },
                    ],
                };
            }
        },
    );
}
