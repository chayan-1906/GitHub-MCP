import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { printInConsole } from "mcp-utils/utils";
import { transport } from "../server";

import { registerTool as myGitHubAccount } from '../tools/profile/my-github-account';

import { registerTool as searchCode } from '../tools/github/search/search-code';
import { registerTool as searchRepositories } from '../tools/github/search/search-repositories';
import { registerTool as searchIssues } from '../tools/github/search/search-issues';
import { registerTool as searchPRs } from '../tools/github/search/search-pull-requests';

import { registerTool as listRepositories } from '../tools/github/repository/list-repositories';
import { registerTool as getRepositoryDetails } from '../tools/github/repository/get-repository-details';
import { registerTool as createRepository } from '../tools/github/repository/create-repository';
import { registerTool as updateRepository } from '../tools/github/repository/update-repository';
import { registerTool as renameRepository } from '../tools/github/repository/rename-repository';
import { registerTool as deleteRepository } from '../tools/github/repository/delete-repository';
import { registerTool as forkRepository } from '../tools/github/repository/fork-repository';
import { registerTool as modifyRepositoryVisibility } from '../tools/github/repository/modify-repository-visibility';
import { registerTool as listCollaborators } from '../tools/github/repository/list-collaborators';
import { registerTool as addRemoveCollaborators } from '../tools/github/repository/add-remove-collaborators';
import { registerTool as repositoryTree } from '../tools/github/repository/repository-tree';

import { registerTool as listBranches } from '../tools/github/branch/list-branches';
import { registerTool as getBranchDetails } from '../tools/github/branch/get-branch-details';
import { registerTool as createBranch } from '../tools/github/branch/create-branch';
import { registerTool as setDefaultBranch } from '../tools/github/branch/set-default-branch';
import { registerTool as deleteBranch } from '../tools/github/branch/delete-branch';

import { registerTool as listCommits } from '../tools/github/commit/list-commits';
import { registerTool as getCommitModifications } from '../tools/github/commit/get-commit-modifications';

import { registerTool as getFileContent } from '../tools/github/get-file-content';
import { registerTool as getFileBlame } from '../tools/github/get-file-blame';
import { registerTool as commitFiles } from '../tools/github/commit-files';

import { registerTool as listIssues } from '../tools/github/issue/list-issues';
import { registerTool as getIssueDetails } from '../tools/github/issue/get-issue-details';
import { registerTool as getIssueComments } from '../tools/github/issue/get-issue-comments';
import { registerTool as createIssue } from '../tools/github/issue/create-issue';
import { registerTool as updateIssue } from '../tools/github/issue/update-issue';
import { registerTool as updateIssueState } from '../tools/github/issue/update-issue-state';
import { registerTool as assignIssue } from '../tools/github/issue/assign-issue';
import { registerTool as addComment } from '../tools/github/issue/add-comment';

import { registerTool as listLabels } from '../tools/github/label/list-labels';
import { registerTool as createLabel } from '../tools/github/label/create-label';
import { registerTool as updateLabel } from '../tools/github/label/update-label';
import { registerTool as deleteLabel } from '../tools/github/label/delete-label';

import { registerTool as listPRs } from '../tools/github/pull-request/list-prs';
import { registerTool as getPRDetails } from '../tools/github/pull-request/get-pull-request-details';
import { registerTool as createPR } from '../tools/github/pull-request/create-pull-request';
import { registerTool as updatePR } from '../tools/github/pull-request/update-pull-request';
import { registerTool as listPRCommits } from '../tools/github/pull-request/list-pull-request-commits';
import { registerTool as listPRFiles } from '../tools/github/pull-request/list-pull-request-files';
import { registerTool as updatePRState } from '../tools/github/pull-request/update-pull-request-state';
import { registerTool as mergePR } from '../tools/github/pull-request/merge-pull-request';
import { registerTool as getPRReviews } from '../tools/github/pull-request/get-pull-request-reviews';
import { registerTool as createPRReview } from '../tools/github/pull-request/create-pull-request-review';
import { registerTool as requestPRReview } from '../tools/github/pull-request/request-pull-request-review';
import { registerTool as dismissPRReview } from '../tools/github/pull-request/dismiss-pull-request-review';
import { registerTool as markPRForPRReview } from '../tools/github/pull-request/mark-pull-request-review';
import { registerTool as getPRComments } from '../tools/github/pull-request/get-pull-request-comments';
import { registerTool as replyToPRComment } from '../tools/github/pull-request/reply-to-pull-request-comment';

import { registerTool as listWorkflowRuns } from '../tools/github/actions/list-workflow-runs';
import { registerTool as getWorkflowRun } from '../tools/github/actions/get-workflow-run';
import { registerTool as getJobLogs } from '../tools/github/actions/get-job-logs';

import { registerTool as listReleases } from '../tools/github/release/list-releases';
import { registerTool as createRelease } from '../tools/github/release/create-release';
import { registerTool as updateRelease } from '../tools/github/release/update-release';
import { registerTool as deleteRelease } from '../tools/github/release/delete-release';

async function setupMcpTools(server: McpServer) {
    const start = Date.now();

    myGitHubAccount(server);

    searchCode(server);
    searchRepositories(server);
    searchIssues(server);
    searchPRs(server);

    listRepositories(server);
    getRepositoryDetails(server);
    createRepository(server);
    updateRepository(server);
    renameRepository(server);
    deleteRepository(server);
    forkRepository(server);
    modifyRepositoryVisibility(server);
    listCollaborators(server);
    addRemoveCollaborators(server);
    repositoryTree(server);

    listBranches(server);
    getBranchDetails(server);
    createBranch(server);
    setDefaultBranch(server);
    deleteBranch(server);

    listCommits(server);
    getCommitModifications(server);

    getFileContent(server);
    getFileBlame(server);
    commitFiles(server);

    listIssues(server);
    getIssueDetails(server);
    getIssueComments(server);
    createIssue(server);
    updateIssue(server);
    updateIssueState(server);
    assignIssue(server);
    addComment(server);

    listLabels(server);
    createLabel(server);
    updateLabel(server);
    deleteLabel(server);

    listPRs(server);
    getPRDetails(server);
    createPR(server);
    updatePR(server);
    listPRCommits(server);
    listPRFiles(server);
    updatePRState(server);
    mergePR(server);
    getPRReviews(server);
    createPRReview(server);
    requestPRReview(server);
    dismissPRReview(server);
    markPRForPRReview(server);
    getPRComments(server);
    replyToPRComment(server);

    listWorkflowRuns(server);
    getWorkflowRun(server);
    getJobLogs(server);

    listReleases(server);
    createRelease(server);
    updateRelease(server);
    deleteRelease(server);

    await printInConsole(transport, `All tools loaded in ${Date.now() - start}ms`);
}

export { setupMcpTools };
