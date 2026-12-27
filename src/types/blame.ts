export interface IBlameRange {
    startingLine: number;
    endingLine: number;
    commit: {
        oid: string;
        messageHeadline: string;
        committedDate: string;
        url: string;
        author: {
            name: string | null;
            // null when the email of the commit belongs to no GitHub account
            user: { login: string; } | null;
        } | null;
    };
}

// graphqlApi:: https://api.github.com/graphql
export interface IBlameResponse {
    data?: {
        repository: {
            // null when the branch does not exist, and without blame when it is not a commit
            object: {
                blame?: {
                    ranges: IBlameRange[];
                };
            } | null;
        } | null;
    };
    errors?: { message: string; }[];
}
