import { z } from "zod";
import axios from "axios";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../../server";
import { tools } from "../../../utils/constants";
import { apis, buildHeader } from "../../../utils/apis";
import { IPullRequestCodeComment } from "../../../types";
import { getGitHubAccessToken } from "../../../services/OAuth";

const replyToPullRequestComment = async (accessToken: string, owner: string, repository: string, prNumber: number, threadId: number, body: string) => {
    const {data} = await axios.post<IPullRequestCodeComment>(
        apis.replyToPullRequestCommentApi(owner, repository, prNumber, threadId),
        {body},
        buildHeader(accessToken),
    );

    return {
        id: data.id,
        threadId: data.in_reply_to_id,
        file: data.path,
        body: data.body,
        createdAt: data.created_at,
        url: data.html_url,
    };
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.replyToPRComment;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                owner: z.string().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                prNumber: z.number().min(1).describe(toolConfig.parameters.find(p => p.name === 'prNumber')?.techDescription || ''),
                threadId: z.number().min(1).describe(toolConfig.parameters.find(p => p.name === 'threadId')?.techDescription || ''),
                body: z.string().min(1).describe(toolConfig.parameters.find(p => p.name === 'body')?.techDescription || ''),
            },
            annotations: {destructiveHint: false},
        },
        async ({owner, repository, prNumber, threadId, body}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) return {content};

            try {
                const reply = await replyToPullRequestComment(accessToken, owner, repository, prNumber, threadId, body);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(reply, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                sendError(transport, new Error(`Failed to reply to the pull request comment: ${error}`), tools.replyToPRComment.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to reply to the pull request comment ❌: ${error.message}`,
                        },
                    ],
                };
            }
        },
    );
}
