// getBranchDetailsApi:: https://api.github.com/repos/owner/repo/branches/master
export interface IBranchHead {
    commit: {
        sha: string;
        commit: {
            tree: {
                sha: string;
            };
        };
    };
}

export interface IFileToCommit {
    path: string;
    content: string;
}

// createTreeApi:: https://api.github.com/repos/owner/repo/git/trees
export interface ITreeChange {
    path: string;
    mode: string;
    type: 'blob';
    content?: string;
    // null deletes the file
    sha?: null;
}
