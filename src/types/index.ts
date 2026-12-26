// home page
export interface IToolParameter {
    name: string;
    techDescription: string;
    userFriendlyDescription: string;
    optional?: boolean;
}

export interface ITool {
    name: string;
    category: string;
    techDescription: string;
    userFriendlyDescription: string;
    parameters: IToolParameter[];
}

// repositoryDetailsApi:: https://api.github.com/repos/chayan-1906/Busgo-React-Native
interface IOwner {
    login: string;
    id: number;
    node_id: string;
    avatar_url: string;
    gravatar_id: string;
    url: string;
    html_url: string;
    followers_url: string;
    following_url: string;
    gists_url: string;
    starred_url: string;
    subscriptions_url: string;
    organizations_url: string;
    repos_url: string;
    events_url: string;
    received_events_url: string;
    type: string;
    user_view_type: string;
    site_admin: boolean;
}

export interface IRepositoryDetails {
    id: number;
    node_id: string;
    name: string;
    full_name: string;
    private: boolean;
    owner: IOwner;
    html_url: string;
    description: string;
    fork: boolean;
    url: string;
    forks_url: string;
    keys_url: string;
    collaborators_url: string;
    teams_url: string;
    hooks_url: string;
    issue_events_url: string;
    events_url: string;
    assignees_url: string;
    branches_url: string;
    tags_url: string;
    blobs_url: string;
    git_tags_url: string;
    git_refs_url: string;
    trees_url: string;
    statuses_url: string;
    languages_url: string;
    stargazers_url: string;
    contributors_url: string;
    subscribers_url: string;
    subscription_url: string;
    commits_url: string;
    git_commits_url: string;
    comments_url: string;
    issue_comment_url: string;
    contents_url: string;
    compare_url: string;
    merges_url: string;
    archive_url: string;
    downloads_url: string;
    issues_url: string;
    pulls_url: string;
    milestones_url: string;
    notifications_url: string;
    labels_url: string;
    releases_url: string;
    deployments_url: string;
    created_at: string;
    updated_at: string;
    pushed_at: string;
    git_url: string;
    ssh_url: string;
    clone_url: string;
    svn_url: string;
    homepage: string;
    size: number;
    stargazers_count: number;
    watchers_count: number;
    language: string;
    has_issues: boolean;
    has_projects: boolean;
    has_downloads: boolean;
    has_wiki: boolean;
    has_pages: boolean;
    has_discussions: boolean;
    forks_count: number;
    mirror_url: string | null;
    archived: boolean;
    disabled: boolean;
    open_issues_count: number;
    license: any; // Adjust if you have license schema
    allow_forking: boolean;
    is_template: boolean;
    web_commit_signoff_required: boolean;
    topics: string[];
    visibility: string;
    forks: number;
    open_issues: number;
    watchers: number;
    default_branch: string;
    temp_clone_token: string | null;
    network_count: number;
    subscribers_count: number;
}

// createRepositoryApi:: https://api.github.com/user/repos
export interface ICreateRepositoryParams {
    name: string;
    description?: string;
    isPrivate?: boolean;
    autoInit?: boolean;
}

// listCollaboratorsApi:: https://api.github.com/repos/${owner}/${repository}/collaborators
export interface ICollaborator {
    login: string;
    html_url: string;
    permissions: {
        admin: boolean;
        push: boolean;
    };
}

// listInvitationsApi:: https://api.github.com/repos/${owner}/${repository}/invitations
export interface IInvitation {
    id: string;
    invitee: {
        login: string;
        html_url: string;
    };
    permissions: string;
}

// listAllBranchesApi:: https://api.github.com/repos/chayan-1906/Busgo-React-Native/branches
interface ICommitInfo {
    sha: string;
    url: string;
}

export interface IBranchDetails {
    name: string;
    commit: ICommitInfo;
    protected: boolean;
}

// listFilesApi:: https://api.github.com/repos/chayan-1906/Busgo-React-Native/git/trees/master?recursive=1
export interface IFileItem {
    path: string;
    mode: string;
    type: "blob" | "tree" | "commit"; // file, directory, or submodule
    sha: string;
    size?: number;
    url: string;
}

export interface IFilterOptions {
    pattern?: string;
    fileType?: 'files' | 'directories';
    limit?: number;
    offset?: number;
}

export interface ITreeNode {
    name: string;
    path: string;
    type: 'blob' | 'tree';
    size?: number;
    children?: ITreeNode[];
    sha: string;
    url: string;
}

export interface IPaginationInfo {
    hasMore: boolean;
    currentOffset: number;
    suggestedNextOffset: number;
    totalResults: number;
}

export interface IFileTree {
    sha: string;
    url: string;
    tree: IFileItem[];
    truncated: boolean;
}

// getFileContentApi:: https://api.github.com/repos/chayan-1906/Busgo-React-Native/contents/src/index.dt.ts?ref=master
interface IGitHubContentLink {
    self: string;
    git: string;
    html: string;
}

export interface IGitHubContent {
    name: string;
    path: string;
    sha: string;
    size: number;
    url: string;
    html_url: string;
    git_url: string;
    download_url: string | null;
    type: 'file' | 'dir' | 'symlink' | 'submodule';
    content?: string; // only in single file response
    encoding?: 'base64'; // only in single file response
    _links: IGitHubContentLink;
}

// createBlobApi:: https://api.github.com/repos/owner/repo/git/blobs
export interface IGitBlob {
    sha: string;
    url: string;
}

// createTreeApi:: https://api.github.com/repos/owner/repo/git/trees
export interface IGitTree {
    sha: string;
    url: string;
    tree: Array<{
        path: string;
        mode: string;
        type: string;
        sha: string;
        size?: number;
        url: string;
    }>;
}

// createCommitApi:: https://api.github.com/repos/owner/repo/git/commits
export interface IGitCommit {
    sha: string;
    url: string;
    html_url: string;
    author: {
        name: string;
        email: string;
        date: string;
    };
    committer: {
        name: string;
        email: string;
        date: string;
    };
    tree: {
        sha: string;
        url: string;
    };
    message: string;
    parents: Array<{
        sha: string;
        url: string;
        html_url: string;
    }>;
    files: ICommitFile[];
}

// listCommitsApi:: https://api.github.com/repos/owner/repo/commits
// listPullRequestCommitsApi:: https://api.github.com/repos/owner/repo/pulls/1/commits
export interface ICommitListItem {
    sha: string;
    html_url: string;
    commit: {
        message: string;
        author: {
            name?: string;
            email?: string;
            date?: string;
        } | null;
    };
}

// commitDetailsApi:: https://api.github.com/repos/owner/repo/commits/sha
export interface ICommitFile {
    filename: string;
    status: 'added' | 'removed' | 'modified' | 'renamed' | 'copied' | 'changed' | 'unchanged';
    additions: number;
    deletions: number;
    changes: number;
    patch?: string;
    blob_url: string;
    raw_url: string;
    contents_url: string;
    sha?: string;
    previous_filename?: string;
}

// listIssuesApi:: https://api.github.com/repos/repos/chayan-1906/School-Management-Next.js/issues
// issueDetailsApi:: https://api.github.com/repos/repos/chayan-1906/School-Management-Next.js/issues/1
export interface IIssueDetails {
    id: number;
    number: number;
    title: string;
    body?: string;
    state: string;
    locked: boolean;
    created_at: string;
    updated_at: string;
    closed_at?: string;
    user: {
        login: string;
        id: number;
        avatar_url: string;
        html_url: string;
        type: string;
    };
    assignee?: {
        login: string;
        id: number;
        avatar_url: string;
        html_url: string;
    };
    assignees: Array<{
        login: string;
        id: number;
        avatar_url: string;
        html_url: string;
    }>;
    labels: Array<{
        id: number;
        name: string;
        color: string;
        description?: string;
    }>;
    milestone?: {
        id: number;
        number: number;
        title: string;
        description?: string;
        state: string;
        due_on?: string;
    };
    comments: number;
    html_url: string;
    repository_url: string;
    state_reason?: string;
    pull_request?: {
        url: string;
        html_url: string;
        diff_url: string;
        patch_url: string;
    };
}

// issueCommentsApis:: https://api.github.com/repos/repos/chayan-1906/School-Management-Next.js/issues/1/comments
interface IIssueUser {
    login: string;
    id: number;
    avatar_url: string;
    html_url: string;
    type: string;
}

export interface IIssueAssignee {
    login: string;
    id: number;
    avatar_url: string;
    html_url: string;
}

interface ICommentReactions {
    total_count: number;
    "+1": number;
    "-1": number;
    laugh: number;
    hooray: number;
    confused: number;
    heart: number;
    rocket: number;
    eyes: number;
}

export interface IIssueComment {
    id: number;
    body: string;
    created_at: string;
    updated_at: string;
    user: IIssueUser;
    html_url: string;
    issue_url: string;
    reactions: ICommentReactions;
    author_association: string;
}

// pullRequestCodeCommentsApi:: https://api.github.com/repos/owner/repo/pulls/1/comments
// replyToPullRequestCommentApi:: https://api.github.com/repos/owner/repo/pulls/1/comments/1/replies
export interface IPullRequestCodeComment {
    id: number;
    body: string;
    // a deleted account has no user
    user: IIssueUser | null;
    created_at: string;
    updated_at: string;
    html_url: string;
    path: string;
    // null when the code has changed since the comment was written
    line?: number | null;
    original_line?: number | null;
    diff_hunk: string;
    // only replies have it. it is always the id of the first comment of the thread
    in_reply_to_id?: number;
}

// listReleasesApi:: https://api.github.com/repos/owner/repo/releases
// createReleaseApi:: https://api.github.com/repos/owner/repo/releases
export interface IRelease {
    id: number;
    tag_name: string;
    name: string;
    body: string;
    draft: boolean;
    prerelease: boolean;
    created_at: string;
    published_at: string;
    html_url: string;
    tarball_url: string;
    zipball_url: string;
    author?: {
        login: string;
        id: number;
        avatar_url: string;
        html_url: string;
    };
}

// listPullRequestsApi:: https://api.github.com/repos/owner/repo/pulls
export interface IPullRequest {
    id: number;
    number: number;
    title: string;
    body?: string;
    state: 'open' | 'closed' | 'draft';
    created_at: string;
    updated_at: string;
    closed_at?: string;
    merged_at?: string;
    html_url: string;
    diff_url: string;
    patch_url: string;
    user: {
        login: string;
        id: number;
        avatar_url: string;
        html_url: string;
    };
    assignee?: {
        login: string;
        id: number;
        avatar_url: string;
        html_url: string;
    };
    assignees: Array<{
        login: string;
        id: number;
        avatar_url: string;
        html_url: string;
    }>;
    labels: Array<{
        id: number;
        name: string;
        color: string;
        description?: string;
    }>;
    head: {
        ref: string;
        sha: string;
        repo?: {
            name: string;
            full_name: string;
            html_url: string;
        };
    };
    base: {
        ref: string;
        sha: string;
        repo: {
            name: string;
            full_name: string;
            html_url: string;
        };
    };
    draft: boolean;
    merged: boolean;
    mergeable?: boolean;
    commits: number;
    additions: number;
    deletions: number;
    changed_files: number;
}

// mergePullRequestApi:: https://api.github.com/repos/owner/repo/pulls/{number}/merge
export interface IMergeResponse {
    sha: string;
    merged: boolean;
    message: string;
}

// getPullRequestReviewsApi:: https://api.github.com/repos/owner/repo/pulls/{number}/reviews
// createPullRequestReviewApi:: https://api.github.com/repos/owner/repo/pulls/{number}/reviews
export interface IPullRequestReview {
    id: number;
    user: {
        login: string;
        id: number;
        avatar_url: string;
        html_url: string;
    };
    body: string;
    state: 'APPROVED' | 'CHANGES_REQUESTED' | 'COMMENTED' | 'DISMISSED' | 'PENDING';
    html_url: string;
    pull_request_url: string;
    submitted_at: string;
    commit_id: string;
    author_association: string;
}

// requestPullRequestReviewApi:: https://api.github.com/repos/owner/repo/pulls/{number}/requested_reviewers
export interface IReviewRequest {
    users: Array<{
        login: string;
        id: number;
        avatar_url: string;
        html_url: string;
    }>;
    teams: Array<{
        id: number;
        name: string;
        slug: string;
    }>;
}

// dismissPullRequestReviewApi:: https://api.github.com/repos/owner/repo/pulls/{number}/reviews/{review_id}/dismissals
// markPullRequestReviewApi:: https://api.github.com/repos/owner/repo/pulls/{number}/reviews/{review_id}/events
export interface IReviewResponse {
    message: string;
    review?: IPullRequestReview;
}
