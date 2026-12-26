import { z } from "zod";
import axios from "axios";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../server";
import { tools } from "../../utils/constants";
import { apis, buildHeader } from "../../utils/apis";
import { getGitHubErrorMessage } from "../../utils/errors";
import { getGitHubAccessToken } from "../../services/OAuth";
import { IFileItem, IFileTree, IGitCommit, IGitTree } from "../../types";
import { IBranchHead, IFileToCommit, ITreeChange } from "../../types/commit";

const normalFileMode = '100644';

const commitFiles = async (accessToken: string, owner: string, repository: string, branch: string, commitMessage: string, files: IFileToCommit[], deletedPaths: string[]) => {
    const paths: string[] = [...files.map(({path}: IFileToCommit) => path), ...deletedPaths];
    if (!paths.length) throw new Error('Nothing to commit: give at least one file to add, change or delete');

    const repeatedPath: string | undefined = paths.find((path: string, index: number) => paths.indexOf(path) !== index);
    if (repeatedPath) throw new Error(`"${repeatedPath}" is listed more than once`);

    // the new commit starts from the latest commit of the branch, so all other files stay as they are
    const {data: {commit: latestCommit}} = await axios.get<IBranchHead>(apis.getBranchDetailsApi(owner, repository, branch), buildHeader(accessToken));
    const latestTreeSha: string = latestCommit.commit.tree.sha;

    const {data: {tree: currentTree, truncated}} = await axios.get<IFileTree>(apis.listFilesApi(owner, repository, latestTreeSha), buildHeader(accessToken));
    const currentFiles = new Map<string, IFileItem>(currentTree.filter(({type}: IFileItem) => type === 'blob').map((file: IFileItem) => [file.path, file]));

    // GitHub sends only a part of the list for very big repositories, so a missing file is not proof there
    const missingPaths: string[] = truncated ? [] : deletedPaths.filter((path: string) => !currentFiles.has(path));
    if (missingPaths.length) throw new Error(`Cannot delete, not a file on branch "${branch}": ${missingPaths.join(', ')}`);

    const changes: ITreeChange[] = [
        // scripts stay executable
        ...files.map(({path, content}: IFileToCommit): ITreeChange => ({path, content, type: 'blob', mode: currentFiles.get(path)?.mode === '100755' ? '100755' : normalFileMode})),
        ...deletedPaths.map((path: string): ITreeChange => ({path, sha: null, type: 'blob', mode: normalFileMode})),
    ];

    const {data: newTree} = await axios.post<IGitTree>(apis.createTreeApi(owner, repository), {base_tree: latestTreeSha, tree: changes}, buildHeader(accessToken));
    if (newTree.sha === latestTreeSha) throw new Error('Nothing to commit: the files already have this content');

    const {data: newCommit} = await axios.post<IGitCommit>(
        apis.createCommitApi(owner, repository),
        {message: commitMessage, tree: newTree.sha, parents: [latestCommit.sha]},
        buildHeader(accessToken),
    );

    // without force, GitHub refuses this when someone else has pushed in the meantime
    await axios.patch(apis.updateBranchRefApi(owner, repository, branch), {sha: newCommit.sha, force: false}, buildHeader(accessToken));

    return {
        repository: `${owner}/${repository}`,
        branch,
        commitMessage,
        added: files.filter(({path}: IFileToCommit) => !currentFiles.has(path)).map(({path}: IFileToCommit) => path),
        changed: files.filter(({path}: IFileToCommit) => currentFiles.has(path)).map(({path}: IFileToCommit) => path),
        deleted: deletedPaths,
        commitSha: newCommit.sha,
        commitUrl: `https://github.com/${owner}/${repository}/commit/${newCommit.sha}`,
    };
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.commitFiles;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                owner: z.string().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                branch: z.string().describe(toolConfig.parameters.find(p => p.name === 'branch')?.techDescription || ''),
                commitMessage: z.string().min(1).describe(toolConfig.parameters.find(p => p.name === 'commitMessage')?.techDescription || ''),
                files: z.array(z.object({path: z.string().min(1), content: z.string()})).default([]).describe(toolConfig.parameters.find(p => p.name === 'files')?.techDescription || ''),
                deletedPaths: z.array(z.string().min(1)).default([]).describe(toolConfig.parameters.find(p => p.name === 'deletedPaths')?.techDescription || ''),
            },
            annotations: {destructiveHint: true},
        },
        async ({owner, repository, branch, commitMessage, files, deletedPaths}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) return {content};

            try {
                const commit = await commitFiles(accessToken, owner, repository, branch, commitMessage, files, deletedPaths);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(commit, null, 2),
                        },
                    ],
                };
            } catch (error: any) {
                const message: string = getGitHubErrorMessage(error);
                sendError(transport, new Error(`Failed to commit files: ${message}`), tools.commitFiles.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to commit files ❌: ${message}`,
                        },
                    ],
                };
            }
        },
    );
}
