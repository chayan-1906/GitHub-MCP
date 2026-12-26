import axios from "axios";
import { apis, buildHeader } from "../utils/apis";
import { ISearchIssueItem, ISearchResponse } from "../types/search";

// owner and repository limit the search to one account or one repository
const buildQuery = (query: string, owner?: string, repository?: string, filter?: string): string => {
    if (repository && !owner) throw new Error('owner is needed to search in one repository');

    const place: string = repository ? `repo:${owner}/${repository}` : owner ? `user:${owner}` : '';
    return [query, place, filter].filter(Boolean).join(' ');
}

const search = async <T>(accessToken: string, type: 'code' | 'repositories' | 'issues', query: string, perPage: number, currentPage: number, sort?: string): Promise<ISearchResponse<T>> => {
    const {headers} = buildHeader(accessToken);

    try {
        // text-match also returns the piece of code that was found
        const {data} = await axios.get<ISearchResponse<T>>(apis.searchApi(type, query, perPage, currentPage, sort), {
            headers: {...headers, Accept: 'application/vnd.github.text-match+json'},
        });
        return data;
    } catch (error: any) {
        // GitHub explains what is wrong with the search
        const {message, errors} = error.response?.data || {};
        const details: string = (errors || []).map((item: { message?: string }) => item.message).filter(Boolean).join('. ');
        throw new Error([message || error.message, details].filter(Boolean).join(': '));
    }
}

const searchIssuesOrPullRequests = async (accessToken: string, filter: 'is:issue' | 'is:pr', query: string, perPage: number, currentPage: number, owner?: string, repository?: string, sort?: string) => {
    const {total_count, incomplete_results, items} = await search<ISearchIssueItem>(accessToken, 'issues', buildQuery(query, owner, repository, filter), perPage, currentPage, sort);

    return {
        totalCount: total_count,
        incompleteResults: incomplete_results,
        items: items.map((item: ISearchIssueItem) => ({
            repository: item.repository_url.split('/repos/')[1],
            number: item.number,
            title: item.title,
            state: item.state,
            ...(item.pull_request && {isMerged: !!item.pull_request.merged_at, isDraft: !!item.draft}),
            author: item.user?.login ?? 'ghost',
            labels: item.labels.map(({name}: { name: string }) => name),
            comments: item.comments,
            createdAt: item.created_at,
            updatedAt: item.updated_at,
            url: item.html_url,
        })),
    };
}

export { buildQuery, search, searchIssuesOrPullRequests };
