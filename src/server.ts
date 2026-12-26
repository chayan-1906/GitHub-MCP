const startTime = Date.now();

import express from 'express';
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { addOrUpdateMCPServer, freezePortOnQuit, printInConsole, sendError, setEntry } from "mcp-utils/utils";
import { PORT } from "./config/config";
import AuthRoutes from "./routes/AuthRoutes";
import { constants } from "./utils/constants";
import SystemRoutes from "./routes/SystemRoutes";
import { setupMcpTools } from "./controllers/ToolsController";

const app = express();
export const transport = new StdioServerTransport();

app.use(express.json());
app.use('/', SystemRoutes);
app.use('/auth', AuthRoutes);

// Create an MCP server
const server = new McpServer(
    {
        name: 'GitHub',
        version: '2.1.0',
    },
    {instructions: constants.serverInstructions},
);

freezePortOnQuit();

const serverName = 'github';

// Start receiving messages on stdin and sending messages on stdout
async function startMcp() {
    await Promise.all([
        setupMcpTools(server),
    ]);
    await server.connect(transport);
}

// Several copies can run at the same time, one for each Claude app or window. Only one of them can use the port,
// and only the login page and the homepage need it. The others keep checking, so one of them takes over when it is free
let isPortMessageShown = false;

function startLoginPage(): void {
    app.listen(PORT, async (error?: Error) => {
        if (!error) {
            await printInConsole(transport, `Login page running on http://localhost:${PORT}, started in ${Date.now() - startTime}ms`);
            return;
        }

        setTimeout(startLoginPage, 3000);
        if (isPortMessageShown) return;
        isPortMessageShown = true;
        await printInConsole(transport, `Port ${PORT} is used by another copy or program, so http://localhost:${PORT} does not show this copy. The tools still work (${error.message})`);
    });
}

async function addToClaudeDesktop(): Promise<void> {
    try {
        const {entry} = setEntry('', 'tsx') as any;
        await addOrUpdateMCPServer(serverName, entry);
    } catch (error: any) {
        // another copy may be saving the same file right now. the tools do not depend on it
        sendError(transport, new Error(`Failed to update the Claude Desktop settings: ${error.message}`), 'update-claude-config');
    }
}

async function startServer(): Promise<void> {
    await startMcp();
    // Claude closes stdin when it quits, so this copy has to stop too
    process.stdin.on('end', () => process.exit(0));
    await printInConsole(transport, `All tools loaded in ${Date.now() - startTime}ms`);

    startLoginPage();
    await addToClaudeDesktop();
}

startServer();
