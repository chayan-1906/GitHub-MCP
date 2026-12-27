import { z } from "zod";
import axios from "axios";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendError } from "mcp-utils/utils";
import { transport } from "../../../server";
import { tools } from "../../../utils/constants";
import { apis, buildHeader } from "../../../utils/apis";
import { getGitHubErrorMessage } from "../../../utils/errors";
import { getGitHubAccessToken } from "../../../services/OAuth";

const maxErrors = 20;

// removes the time at the start of a line and the color codes, which only make the log longer
const cleanLine = (line: string): string => line.replace(/^﻿?\d{4}-\d{2}-\d{2}T[\d:.]+Z /, '').replace(/\u001b\[[\d;]*[A-Za-z]/g, '');

const getJobLogs = async (accessToken: string, owner: string, repository: string, jobId: number, lineCount: number, startLine?: number) => {
    const {data} = await axios.get<string>(apis.getJobLogsApi(owner, repository, jobId), buildHeader(accessToken));

    const lines: string[] = data.trimEnd().split(/\r?\n/).map(cleanLine);
    const errors = lines
        .map((text: string, index: number) => ({line: index + 1, text}))
        .filter(({text}: { text: string }) => text.startsWith('##[error]'));

    // clean-up steps run after the error, so the lines up to the last error say more than the end of the log
    const lastLine: number = errors.length ? errors[errors.length - 1].line : lines.length;
    const firstLine: number = startLine ?? Math.max(1, lastLine - lineCount + 1);
    if (firstLine > lines.length) throw new Error(`The log has only ${lines.length} lines`);

    const shownLines: string[] = lines.slice(firstLine - 1, firstLine - 1 + lineCount);

    return {
        totalLines: lines.length,
        shownLines: `${firstLine}-${firstLine + shownLines.length - 1}`,
        // the last errors are usually the ones that made the job fail
        errors: errors.slice(-maxErrors),
        log: shownLines.join('\n'),
    };
}

export const registerTool = (server: McpServer) => {
    const toolConfig = tools.getJobLogs;
    server.registerTool(
        toolConfig.name,
        {
            description: toolConfig.techDescription,
            inputSchema: {
                owner: z.string().describe(toolConfig.parameters.find(p => p.name === 'owner')?.techDescription || ''),
                repository: z.string().describe(toolConfig.parameters.find(p => p.name === 'repository')?.techDescription || ''),
                jobId: z.number().min(1).describe(toolConfig.parameters.find(p => p.name === 'jobId')?.techDescription || ''),
                lineCount: z.number().min(1).max(1000).default(100).describe(toolConfig.parameters.find(p => p.name === 'lineCount')?.techDescription || ''),
                startLine: z.number().min(1).optional().describe(toolConfig.parameters.find(p => p.name === 'startLine')?.techDescription || ''),
            },
            annotations: {readOnlyHint: true},
        },
        async ({owner, repository, jobId, lineCount, startLine}) => {
            const {accessToken, response: {content}} = await getGitHubAccessToken();
            if (!accessToken) return {content};

            try {
                const {log, ...details} = await getJobLogs(accessToken, owner, repository, jobId, lineCount, startLine);

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: `${JSON.stringify(details, null, 2)}\n\n${log}`,
                        },
                    ],
                };
            } catch (error: any) {
                // GitHub deletes old logs
                const message: string = error.response?.status === 410 ? 'GitHub has already deleted this log, because it is too old' : getGitHubErrorMessage(error);
                sendError(transport, new Error(`Failed to get the job log: ${message}`), tools.getJobLogs.name);
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Failed to get the job log ❌: ${message}`,
                        },
                    ],
                };
            }
        },
    );
}
