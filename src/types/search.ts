import { IRepositoryDetails } from "./index";

// searchApi:: https://api.github.com/search/code?q=addClass+repo:jquery/jquery
export interface ISearchResponse<T> {
    total_count: number;
    // true when GitHub ran out of time and did not look everywhere
    incomplete_results: boolean;
    items: T[];
}

export interface ISearchCodeItem {
    path: string;
    html_url: string;
    repository: {
        full_name: string;
    };
    text_matches?: {
        fragment: string;
    }[];
}

export type TSearchRepositoryItem = Pick<IRepositoryDetails, 'full_name' | 'description' | 'private' | 'html_url' | 'stargazers_count' | 'forks_count' | 'language' | 'topics' | 'updated_at'>;

export interface ISearchIssueItem {
    number: number;
    title: string;
    state: string;
    html_url: string;
    repository_url: string;
    // a deleted account has no user
    user: { login: string } | null;
    labels: { name: string }[];
    comments: number;
    created_at: string;
    updated_at: string;
    draft?: boolean;
    pull_request?: {
        merged_at: string | null;
    };
}
