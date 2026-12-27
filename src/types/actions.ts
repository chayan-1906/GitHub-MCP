// listWorkflowRunsApi:: https://api.github.com/repos/owner/repo/actions/runs
// getWorkflowRunApi:: https://api.github.com/repos/owner/repo/actions/runs/1
export interface IWorkflowRun {
    id: number;
    name: string | null;
    display_title: string;
    run_number: number;
    run_attempt?: number;
    event: string;
    // queued, in_progress, completed...
    status: string | null;
    // success, failure, cancelled... null until the run has finished
    conclusion: string | null;
    head_branch: string | null;
    head_sha: string;
    actor?: { login: string; } | null;
    created_at: string;
    updated_at: string;
    html_url: string;
}

export interface IWorkflowRunsResponse {
    total_count: number;
    workflow_runs: IWorkflowRun[];
}

export interface IWorkflowStep {
    number: number;
    name: string;
    status: string;
    conclusion: string | null;
}

export interface IWorkflowJob {
    id: number;
    name: string;
    status: string;
    conclusion: string | null;
    started_at: string;
    completed_at: string | null;
    html_url: string | null;
    steps?: IWorkflowStep[];
}

// listWorkflowRunJobsApi:: https://api.github.com/repos/owner/repo/actions/runs/1/jobs
export interface IWorkflowJobsResponse {
    total_count: number;
    jobs: IWorkflowJob[];
}
