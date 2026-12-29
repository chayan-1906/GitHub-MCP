const gitHubBaseUrl = 'https://api.github.com';

const apis = {
    /** authentication */
    // get the code the user types on GitHub
    deviceCodeApi: () => 'https://github.com/login/device/code',

    // get the access token once the user has approved
    accessTokenApi: () => 'https://github.com/login/oauth/access_token',

    // get my github account
    myGitHubAccountApi: () => `${gitHubBaseUrl}/user`,


    /** search */
    // search code, repositories, or issues and pull requests
    searchApi: (type: 'code' | 'repositories' | 'issues', query: string, perPage: number, currentPage: number, sort?: string) => {
        const url = `${gitHubBaseUrl}/search/${type}?q=${encodeURIComponent(query)}&per_page=${perPage}&page=${currentPage}`;
        return sort ? `${url}&sort=${sort}` : url;
    },


    /** repositories */
    // list repositories in my github account
    listRepositoriesApi: (perPage: number, currentPage: number) => `${gitHubBaseUrl}/user/repos?affiliation=owner,collaborator,organization_member&per_page=${perPage}&page=${currentPage}`,

    // get repository metadata
    repositoryDetailsApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}`,

    // create repository
    createRepositoryApi: () => `${gitHubBaseUrl}/user/repos`,

    // update repository metadata
    updateRepositoryApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}`,

    // rename repository
    renameRepositoryApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}`,

    // delete repository
    deleteRepositoryApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}`,

    // fork repository
    forkRepositoryApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/forks`,

    // modify-repository-visibility
    modifyRepositoryVisibilityApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}`,


    // list-collaborators
    listCollaboratorsApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/collaborators`,

    // list invitations
    listInvitationsApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/invitations`,

    // add or remove collaborators
    addRemoveCollaboratorsApi: (owner: string, repository: string, username: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/collaborators/${username}`,

    // remove invitation
    cancelInvitationApi: (owner: string, repository: string, invitationId: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/invitations/${invitationId}`,

    /** branches */
    // list branches in a repository
    listAllBranchesApi: (owner: string, repository: string, perPage: number, currentPage: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/branches?per_page=${perPage}&page=${currentPage}`,

    // get a specific branch details
    getBranchDetailsApi: (owner: string, repository: string, branch: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/branches/${branch}`,

    // create a new branch
    createBranchApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}`,

    // set default branch
    setDefaultBranchApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}`,

    // delete branch
    deleteBranchApi: (owner: string, repository: string, branch: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/git/refs/heads/${branch}`,

    /** files */
    // list files
    listFilesApi: (username: string, repository: string, branch: string) => `${gitHubBaseUrl}/repos/${username}/${repository}/git/trees/${branch}?recursive=1`,

    // get file content
    getFileContentApi: (owner: string, repository: string, path: string, branch: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/contents/${encodeURIComponent(path)}?ref=${branch}`,

    // who changed each line of a file. GitHub offers this only through GraphQL
    graphqlApi: () => `${gitHubBaseUrl}/graphql`,

    // commit tree
    createTreeApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/git/trees`,

    // create commit
    createCommitApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/git/commits`,

    // update branch ref
    updateBranchRefApi: (owner: string, repository: string, branch: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/git/refs/heads/${branch}`,


    /** commits */
    // list commits
    listCommitsApi: (owner: string, repository: string, branch: string, perPage: number, page: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/commits?sha=${branch}&per_page=${perPage}&page=${page}`,

    // get commit details
    commitDetailsApi: (owner: string, repository: string, commitSha: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/commits/${commitSha}`,


    /** issues */
    // list issues
    listIssuesApi: (owner: string, repository: string, state: string, includePRs: boolean, perPage: number, page: number, sort: string, direction: string) => {
        const baseUrl = `${gitHubBaseUrl}/repos/${owner}/${repository}/issues?state=${state}&sort=${sort}&direction=${direction}&per_page=${perPage}&page=${page}`;
        return includePRs ? baseUrl : `${baseUrl}&filter=issues`;
    },

    // get issue details
    getIssueDetailsApi: (owner: string, repository: string, issueNumber: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/issues/${issueNumber}`,

    // get issue comments
    issueCommentsApi: (owner: string, repository: string, issueNumber: number, perPage: number, page: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/issues/${issueNumber}/comments?per_page=${perPage}&page=${page}`,

    // add a comment to an issue or a pull request
    addCommentApi: (owner: string, repository: string, issueNumber: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/issues/${issueNumber}/comments`,

    // create issue
    createIssueApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/issues`,

    // update issue
    updateIssueApi: (owner: string, repository: string, issueNumber: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/issues/${issueNumber}`,

    // close issue
    closeIssueApi: (owner: string, repository: string, issueNumber: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/issues/${issueNumber}`,

    // assign issue
    assignIssueApi: (owner: string, repository: string, issueNumber: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/issues/${issueNumber}/assignees`,


    /** labels */
    // list the labels of a repository
    listLabelsApi: (owner: string, repository: string, perPage: number, currentPage: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/labels?per_page=${perPage}&page=${currentPage}`,

    // create label
    createLabelApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/labels`,

    // update label
    updateLabelApi: (owner: string, repository: string, labelName: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/labels/${encodeURIComponent(labelName)}`,

    // delete label
    deleteLabelApi: (owner: string, repository: string, labelName: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/labels/${encodeURIComponent(labelName)}`,


    /** pull requests */
    // list pull requests
    listPullRequestsApi: (owner: string, repository: string, state: string, perPage: number, page: number, sort: string, direction: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls?state=${state}&sort=${sort}&direction=${direction}&per_page=${perPage}&page=${page}`,

    // get pull request details
    getPullRequestDetailsApi: (owner: string, repository: string, prNumber: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls/${prNumber}`,

    // create pull request
    createPullRequestApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls`,

    // update pull request
    updatePullRequestApi: (owner: string, repository: string, prNumber: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls/${prNumber}`,

    // list pull request commits
    listPullRequestCommitsApi: (owner: string, repository: string, prNumber: number, perPage: number, page: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls/${prNumber}/commits?per_page=${perPage}&page=${page}`,

    // list pull request files
    listPullRequestFilesApi: (owner: string, repository: string, prNumber: number, perPage: number, page: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls/${prNumber}/files?per_page=${perPage}&page=${page}`,

    // update pull request state
    updatePullRequestStateApi: (owner: string, repository: string, prNumber: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls/${prNumber}`,

    // merge pull request
    mergePullRequestApi: (owner: string, repository: string, prNumber: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls/${prNumber}/merge`,

    // get pull request reviews
    getPullRequestReviewsApi: (owner: string, repository: string, prNumber: number, perPage: number, page: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls/${prNumber}/reviews?per_page=${perPage}&page=${page}`,

    // create pull request review
    createPullRequestReviewApi: (owner: string, repository: string, prNumber: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls/${prNumber}/reviews`,

    // request pull request review
    requestPullRequestReviewApi: (owner: string, repository: string, prNumber: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls/${prNumber}/requested_reviewers`,

    // dismiss pull request review
    dismissPullRequestReviewApi: (owner: string, repository: string, prNumber: number, reviewId: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls/${prNumber}/reviews/${reviewId}/dismissals`,

    // mark/submit pull request review
    markPullRequestReviewApi: (owner: string, repository: string, prNumber: number, reviewId: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls/${prNumber}/reviews/${reviewId}/events`,

    // get the comments on lines of code in a pull request
    pullRequestCodeCommentsApi: (owner: string, repository: string, prNumber: number, perPage: number, page: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls/${prNumber}/comments?per_page=${perPage}&page=${page}`,

    // reply to a comment on a line of code in a pull request
    replyToPullRequestCommentApi: (owner: string, repository: string, prNumber: number, commentId: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/pulls/${prNumber}/comments/${commentId}/replies`,


    /** actions */
    // list workflow runs
    listWorkflowRunsApi: (owner: string, repository: string, perPage: number, currentPage: number, branch?: string, status?: string) => {
        let url = `${gitHubBaseUrl}/repos/${owner}/${repository}/actions/runs?per_page=${perPage}&page=${currentPage}`;
        if (branch) url += `&branch=${encodeURIComponent(branch)}`;
        if (status) url += `&status=${status}`;
        return url;
    },

    // get workflow run
    getWorkflowRunApi: (owner: string, repository: string, runId: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/actions/runs/${runId}`,

    // list the jobs and steps of a workflow run
    listWorkflowRunJobsApi: (owner: string, repository: string, runId: number, perPage: number, currentPage: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/actions/runs/${runId}/jobs?per_page=${perPage}&page=${currentPage}`,

    // get the log of a job
    getJobLogsApi: (owner: string, repository: string, jobId: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/actions/jobs/${jobId}/logs`,


    /** releases */
    // get releases
    listReleasesApi: (owner: string, repository: string, perPage: number, currentPage: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/releases?per_page=${perPage}&page=${currentPage}`,

    // create release
    createReleaseApi: (owner: string, repository: string) => `${gitHubBaseUrl}/repos/${owner}/${repository}/releases`,

    // update release
    updateReleaseApi: (owner: string, repository: string, releaseId: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/releases/${releaseId}`,

    // delete release
    deleteReleaseApi: (owner: string, repository: string, releaseId: number) => `${gitHubBaseUrl}/repos/${owner}/${repository}/releases/${releaseId}`,
};

const buildHeader = (accessToken: string) => {
    return {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
        },
    };
}

export { gitHubBaseUrl, apis, buildHeader };
