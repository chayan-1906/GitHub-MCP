import { z } from "zod";
import axios from "axios";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../../server";
import { tools } from "../../../utils/constants";
import { IRepositoryDetails } from "../../../types";
import { apis, buildHeader } from "../../../utils/apis";
import { getGitHubErrorMessage } from "../../../utils/errors";
import { getGitHubAccessToken } from "../../../services/OAuth";

const forkRepository = async (accessToken: string, owner: string, repository: string, defaultBranchOnly: boolean, organization?: string, newName?: string) => {
    const payload: {
        default_branch_only: boolean;
        organization?: string;
        name?: string;
    } = {default_branch_only: defaultBranchOnly};
    if (organization) {
        payload.organization = organization;
    }
    if (newName) {
        payload.name = newName;
    }

    const {data} = await axios.post<IRepositoryDetails>(apis.forkRepositoryApi(owner, repository), payload, buildHeader(accessToken));

    // for a repository that is already in the account, GitHub returns the same repository and creates nothing
    if (data.full_name.toLowerCase() === `${owner}/${repository}`.toLowerCase()) {
        throw new Error('This repository is already in that account, so there is nothing to fork');
    }

    return {
        repository: data.full_name,
        forkedFrom: `${owner}/${repository}`,
        isPrivate: data.private,
        defaultBranch: data.default_branch,
        url: data.html_url,
        note: 'GitHub copies the files in the background, so a big repository may need a few minutes. If you had already forked it, this is your existing fork',
    };
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.forkRepository;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                owner: z.string().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                organization: z.string().optional().describe(toolConfig.parameters.find(p => p.name === 'organization')?.techDescription || ''),
                newName: z.string().optional().describe(toolConfig.parameters.find(p => p.name === 'newName')?.techDescription || ''),
                defaultBranchOnly: z.boolean().default(false).describe(toolConfig.parameters.find(p => p.name === 'defaultBranchOnly')?.techDescription || ''),
            },
            annotations: {destructiveHint: false},
        },
        async ({owner, repository, organization, newName, defaultBranchOnly}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) {
                return {content};
            }

            try {
                const fork = await forkRepository(accessToken, owner, repository, defaultBranchOnly, organization, newName);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(fork, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                const message: string = getGitHubErrorMessage(error);
                sendError(transport, new Error(`Failed to fork the repository: ${message}`), tools.forkRepository.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to fork the repository ❌: ${message}`,
                        },
                    ],
                };
            }
        },
    );
}
