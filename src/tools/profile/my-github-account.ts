import axios from "axios";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../server";
import { tools } from "../../utils/constants";
import { apis, buildHeader } from "../../utils/apis";
import { getGitHubAccessToken } from "../../services/OAuth";

export const registerTool = (server: McpServer) => {
    server.registerTool(
        tools.myGitHubAccount.name,
        {
            description: tools.myGitHubAccount.techDescription,
            inputSchema: {},
            annotations: {readOnlyHint: true},
        },
        async ({}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) return {content};

            try {
                const {data: myGitHubDetails} = await axios.get(apis.myGitHubAccountApi(), buildHeader(accessToken));

                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(myGitHubDetails, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                sendError(transport, new Error(`Failed to fetch my github account details: ${error}`), tools.myGitHubAccount.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to fetch my details ❌: ${error.message}`,
                        },
                    ],
                };
            }
        },
    );
}
