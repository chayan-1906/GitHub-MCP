import { z } from "zod";
import axios from "axios";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../../server";
import { tools } from "../../../utils/constants";
import { apis, buildHeader } from "../../../utils/apis";
import { getGitHubErrorMessage } from "../../../utils/errors";
import { getGitHubAccessToken } from "../../../services/OAuth";
import { IWorkflowJob, IWorkflowJobsResponse, IWorkflowRun, IWorkflowStep } from "../../../types/actions";

const getAllJobs = async (accessToken: string, owner: string, repository: string, runId: number): Promise<IWorkflowJob[]> => {
    const jobs: IWorkflowJob[] = [];
    const perPage = 100;

    for (let page = 1; ; page++) {
        const {data} = await axios.get<IWorkflowJobsResponse>(apis.listWorkflowRunJobsApi(owner, repository, runId, perPage, page), buildHeader(accessToken));
        jobs.push(...data.jobs);
        if (data.jobs.length < perPage) {
            return jobs;
        }
    }
}

const getWorkflowRun = async (accessToken: string, owner: string, repository: string, runId: number) => {
    const [{data: run}, jobs] = await Promise.all([
        axios.get<IWorkflowRun>(apis.getWorkflowRunApi(owner, repository, runId), buildHeader(accessToken)),
        getAllJobs(accessToken, owner, repository, runId),
    ]);

    return {
        runId: run.id,
        workflow: run.name,
        title: run.display_title,
        status: run.status,
        result: run.conclusion,
        attempt: run.run_attempt ?? 1,
        branch: run.head_branch,
        commitSha: run.head_sha,
        event: run.event,
        createdAt: run.created_at,
        updatedAt: run.updated_at,
        url: run.html_url,
        jobs: jobs.map((job: IWorkflowJob) => ({
            jobId: job.id,
            name: job.name,
            status: job.status,
            result: job.conclusion,
            startedAt: job.started_at,
            completedAt: job.completed_at,
            steps: (job.steps || []).map(({number, name, status, conclusion}: IWorkflowStep) => ({number, name, result: conclusion ?? status})),
            url: job.html_url,
        })),
    };
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.getWorkflowRun;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                owner: z.string().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                runId: z.number().min(1).describe(toolConfig.parameters.find(p => p.name === 'runId')?.techDescription || ''),
            },
            annotations: {readOnlyHint: true},
        },
        async ({owner, repository, runId}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) {
                return {content};
            }

            try {
                const run = await getWorkflowRun(accessToken, owner, repository, runId);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(run, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                const message: string = getGitHubErrorMessage(error);
                sendError(transport, new Error(`Failed to get the workflow run: ${message}`), tools.getWorkflowRun.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to get the workflow run ❌: ${message}`,
                        },
                    ],
                };
            }
        },
    );
}
