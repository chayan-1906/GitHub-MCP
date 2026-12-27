import { z } from "zod";
import axios from "axios";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../../server";
import { tools } from "../../../utils/constants";
import { apis, buildHeader } from "../../../utils/apis";
import { getGitHubErrorMessage } from "../../../utils/errors";
import { getGitHubAccessToken } from "../../../services/OAuth";
import { IWorkflowRun, IWorkflowRunsResponse } from "../../../types/actions";

const listWorkflowRuns = async (accessToken: string, owner: string, repository: string, perPage: number, currentPage: number, branch?: string, status?: string) => {
    const {data} = await axios.get<IWorkflowRunsResponse>(apis.listWorkflowRunsApi(owner, repository, perPage, currentPage, branch, status), buildHeader(accessToken));

    return {
        totalCount: data.total_count,
        runs: data.workflow_runs.map((run: IWorkflowRun) => ({
            runId: run.id,
            workflow: run.name,
            title: run.display_title,
            status: run.status,
            result: run.conclusion,
            branch: run.head_branch,
            commitSha: run.head_sha,
            event: run.event,
            startedBy: run.actor?.login ?? null,
            createdAt: run.created_at,
            url: run.html_url,
        })),
    };
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.listWorkflowRuns;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                owner: z.string().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                branch: z.string().optional().describe(toolConfig.parameters.find(p => p.name === 'branch')?.techDescription || ''),
                status: z.enum(['success', 'failure', 'cancelled', 'skipped', 'timed_out', 'action_required', 'in_progress', 'queued', 'completed']).optional().describe(toolConfig.parameters.find(p => p.name === 'status')?.techDescription || ''),
                perPage: z.number().min(1).max(100).default(10).describe(toolConfig.parameters.find(p => p.name === 'perPage')?.techDescription || ''),
                currentPage: z.number().min(1).default(1).describe(toolConfig.parameters.find(p => p.name === 'currentPage')?.techDescription || ''),
            },
            annotations: {readOnlyHint: true},
        },
        async ({owner, repository, branch, status, perPage, currentPage}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) {
                return {content};
            }

            try {
                const runs = await listWorkflowRuns(accessToken, owner, repository, perPage, currentPage, branch, status);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(runs, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                const message: string = getGitHubErrorMessage(error);
                sendError(transport, new Error(`Failed to list workflow runs: ${message}`), tools.listWorkflowRuns.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to list workflow runs ❌: ${message}`,
                        },
                    ],
                };
            }
        },
    );
}
