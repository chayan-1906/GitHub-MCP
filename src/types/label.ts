// listLabelsApi:: https://api.github.com/repos/octocat/Hello-World/labels
export interface ILabel {
    id: number;
    name: string;
    // hex code without the leading #
    color: string;
    description: string | null;
    // true for the labels GitHub adds to every new repository
    default: boolean;
}
