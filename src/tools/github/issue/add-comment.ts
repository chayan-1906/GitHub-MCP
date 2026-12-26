import { z } from "zod";
import axios from "axios";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../../server";
import { IIssueComment } from "../../../types";
import { tools } from "../../../utils/constants";
import { apis, buildHeader } from "../../../utils/apis";
import { getGitHubAccessToken } from "../../../services/OAuth";

const addComment = async (accessToken: string, owner: string, repository: string, number: number, body: string) => {
    const {data} = await axios.post<IIssueComment>(apis.addCommentApi(owner, repository, number), {body}, buildHeader(accessToken));

    return {
        id: data.id,
        body: data.body,
        author: data.user.login,
        createdAt: data.created_at,
        url: data.html_url,
    };
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.addComment;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                owner: z.string().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                number: z.number().min(1).describe(toolConfig.parameters.find(p => p.name === 'number')?.techDescription || ''),
                body: z.string().min(1).describe(toolConfig.parameters.find(p => p.name === 'body')?.techDescription || ''),
            },
            annotations: {destructiveHint: false},
        },
        async ({owner, repository, number, body}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) return {content};

            try {
                const comment = await addComment(accessToken, owner, repository, number, body);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(comment, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                sendError(transport, new Error(`Failed to add comment: ${error}`), tools.addComment.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to add comment ❌: ${error.message}`,
                        },
                    ],
                };
            }
        },
    );
}
