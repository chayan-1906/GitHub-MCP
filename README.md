# 🐙 GitHub MCP Server

[![Version](https://img.shields.io/badge/version-2.2.0-blue.svg)](https://github.com/chayan-1906/GitHub-MCP)
[![Node.js](https://img.shields.io/badge/node.js-22.24+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/typescript-7.1.2-blue.svg)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/express-5.3.0-black.svg)](https://expressjs.com/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](https://opensource.org/licenses/MIT)
[![MCP](https://img.shields.io/badge/model_context_protocol-compliant-purple.svg)](https://modelcontextprotocol.io/)
[![GitHub OAuth](https://img.shields.io/badge/github-oauth-black.svg)](https://docs.github.com/en/developers/apps/building-oauth-apps)

An MCP-compliant server built with TypeScript to extend Claude and other AI agents with superpowers for GitHub
Repositories, Branches, Commits, Issues, Pull Requests, Releases, and Actions. Pre-built executables available for
macOS and Windows for easy end-user installation without Node.js dependencies.

It is strong at **managing your own repositories**: create, rename and fork them, switch them between public and private, manage collaborators and branches, and create, edit and delete releases.

---

<img src="https://raw.githubusercontent.com/chayan-1906/GitHub-MCP/master/github.png" alt="logo" width="150"/>

## ⚙️ Quick Start

### Option 1: Use Pre-built Package

The executable works with [Claude Desktop](https://claude.ai/download) and [Claude Code](https://claude.com/claude-code).

> **Updating from v2.0.0 or v2.1.0?** Quit all Claude apps, then replace the old executable with the new one in the same place. Your login stays.
>
> **Updating from v1.x?** Quit all Claude apps before you start the new version, then log in with GitHub once more.

#### 1. Download the Executable:

**macOS (Apple silicon):**
📦 [Download macOS Executable](https://github.com/chayan-1906/GitHub-MCP/releases/latest/download/github)

**Windows:**
📦 [Download Windows Executable](https://github.com/chayan-1906/GitHub-MCP/releases/latest/download/github.exe)

#### 2. Run the Executable:

- **For macOS users**:
  ```bash
  chmod +x github
  ./github
  ```
- **For Windows users**:
  Double-click the file, or run via terminal: `.\github.exe`

#### 3. 🔑 Log in with GitHub

1. Open **http://localhost:20253/auth**
2. Copy the code and enter it on GitHub
3. Approve the access

You only need to do this once. Your login is saved on your own computer, in the `.github-mcp` folder in your home folder, and is sent only to GitHub.

#### 4. Connect it to Claude

- **Claude Desktop**: The executable adds itself when you run it. Quit Claude Desktop and open it again
- **Claude Code**: Run this once, with the full path to your executable:
  ```bash
  claude mcp add --scope user github -- /full/path/to/github
  ```

You can now stop the executable you started in Step 2. Claude starts it by itself, and you can use Claude Desktop and several Claude Code windows at the same time.

**Note**:

1. Do NOT delete the executable
2. If you rename or move the executable, run it again (Step 2) for Claude Desktop. For Claude Code, run `claude mcp remove --scope user github`, then add it again with the new path

#### 5. 🌐 Explore Available Tools (Optional)

Visit the homepage to browse all available tools while Claude or the executable is running:

- **Homepage**: **http://localhost:20253/**
- See all 60 GitHub tools with user-friendly descriptions
- Great for understanding what the server can do

#### 6. Start Asking Tasks:

Just ask in your own words, or paste a GitHub link. For example:

- "Where is `getGitHubAccessToken` defined in chayan-1906/GitHub-MCP?"
- "Why did the last build in my repo fail?"
- "Show me the comments on this pull request, and reply to the first one"

**Claude Desktop**: If Claude searches the web instead of using the GitHub tools, add "use the GitHub tools" to your prompt. Claude Code normally picks them by itself

### Option 2: Build from Source

#### 1. 📁 Clone the repo

```bash
git clone https://github.com/chayan-1906/GitHub-MCP.git
cd GitHub-MCP
```

#### 2. 📦 Install dependencies

```bash
npm install
```

You need Node.js 22.24 or newer. There is nothing to configure: no database and no secret.

#### 3. 🧪 Run the MCP Server

```bash
npm run dev
```

Then log in and open Claude Desktop, as in Option 1, Steps 3 and 4.

For Claude Code, build the executable first, then add it as in Option 1, Step 4. It is saved as `dist/github` on macOS or `dist/github.exe` on Windows:

```bash
npm run package
```

**Using your own GitHub OAuth app (optional):** turn on **Enable Device Flow** in the app's settings on GitHub, then put its client ID in `src/config/config.ts`.

### 🔧 Switch GitHub Accounts

Visit **http://localhost:20253/auth** again and approve with the other GitHub account.

## 📖 User Guide

Detailed
documentation: [GitHub MCP User Guide](https://versed-blinker-33e.notion.site/GitHub-MCP-User-Guide-2120c027172280fb81ccda9b88b8e265)

---

## 🧰 Available Tools

| Tool Name                      | Category      | Description                                                                                                                                                                                                                |
|--------------------------------|---------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `my-github-account`            | Profile       | Retrieves details of the authenticated GitHub user, including username, display name, email (if available), avatar URL, and profile link                                                                                   |
|                                |               |                                                                                                                                                                                                                            |
| `search-code`                  | Search        | Searches for words in code on GitHub, for example the name of a function, class or interface, and returns the files with the matching lines                                                                                 |
| `search-repositories`          | Search        | Searches for repositories on GitHub by name, description, topic, language or stars                                                                                                                                         |
| `search-issues`                | Search        | Searches for issues on GitHub by words, author, label or state                                                                                                                                                             |
| `search-pull-requests`         | Search        | Searches for pull requests on GitHub by words, author, label or state                                                                                                                                                      |
|                                |               |                                                                                                                                                                                                                            |
| `list-repositories`            | Repositories  | Fetches repositories user has access to. Calls repeatedly with increasing currentPage until result is empty                                                                                                                |
| `get-repository-details`       | Repositories  | Fetches metadata of a GitHub repository (e.g., default branch, visibility, description, etc.). Useful before accessing files or commits from a repo                                                                        |
| `create-repository`            | Repositories  | Creates a new GitHub repository for the authenticated user with optional description, visibility, and initialization                                                                                                       |
| `update-repository`            | Repositories  | Updates repository description and/or tags (topics) of a GitHub repository                                                                                                                                                 |
| `rename-repository`            | Repositories  | Renames a GitHub repository owned by the authenticated user                                                                                                                                                                |
| `delete-repository`            | Repositories  | Deletes a GitHub repository owned by the authenticated user. This action is irreversible                                                                                                                                   |
| `fork-repository`              | Repositories  | Forks a GitHub repository into the account of the authenticated user, or into an organization                                                                                                                              |
| `modify-repository-visibility` | Repositories  | Modifies a GitHub repository visibility (private/public/internal)                                                                                                                                                          |
| `list-collaborators`           | Repositories  | Returns a combined list of accepted collaborators and pending invitations for a GitHub Repository, each marked with their status                                                                                           |
| `add-remove-collaborators`     | Repositories  | Adds or removes a collaborator from a GitHub repository                                                                                                                                                                    |
|                                |               |                                                                                                                                                                                                                            |
| `list-branches`                | Branches      | Fetches branches of the authenticated user's repository. Calls repeatedly with increasing currentPage until the result is empty                                                                                            |
| `get-branch-details`           | Branches      | Fetches details of a specific branch in a GitHub repository                                                                                                                                                                |
| `create-branch`                | Branches      | Creates a new branch from a given commit SHA (usually the latest commit of an existing branch)                                                                                                                             |
| `set-default-branch`           | Branches      | Sets the default branch in a GitHub repository                                                                                                                                                                             |
| `delete-branch`                | Branches      | Deletes a branch from a GitHub repository. Cannot delete the default branch                                                                                                                                                |
|                                |               |                                                                                                                                                                                                                            |
| `repository-tree`              | Files         | Displays the hierarchical tree structure of a GitHub repository branch with ASCII tree formatting. Shows files and directories in a visual tree layout with filtering and pagination support.                              |
| `get-file-content`             | Files         | Reads and returns the raw content of a specific file from a GitHub repository branch                                                                                                                                       |
| `get-file-blame`               | Files         | Shows who last changed each part of a file, when, and in which commit (git blame)                                                                                                                                          |
| `commit-files`                 | Files         | Adds, changes and deletes one or more files on a branch in a single commit. All other files stay as they are. This does not use the local file system                                                                      |
|                                |               |                                                                                                                                                                                                                            |
| `list-commits`                 | Commits       | Fetches commits in a branch of a GitHub repository, page by page                                                                                                                                                           |
| `get-commit-modifications`     | Commits       | Returns the list of files modified in a specific GitHub commit                                                                                                                                                             |
|                                |               |                                                                                                                                                                                                                            |
| `list-issues`                  | Issues        | Fetches issues from a GitHub repository, page by page. Calls repeatedly with increasing currentPage until result is empty                                                                                                  |
| `get-issue-details`            | Issues        | Fetches detailed information about a specific GitHub issue by issue number                                                                                                                                                 |
| `get-issue-comments`           | Issues        | Fetches all comments for a GitHub issue, including the original issue, all comments, and participant details. Automatically fetches all pages of comments                                                                  |
| `create-issue`                 | Issues        | Creates a new issue in a GitHub repository. Including body and labels is optional                                                                                                                                          |
| `update-issue`                 | Issues        | Updates the title, body, and/or labels of an existing GitHub issue. Also works for pull requests since PRs are treated as issues for label management.                                                                     |
| `update-issue-state`           | Issues        | Updates the state of a GitHub issue (open or closed) by issue number                                                                                                                                                       |
| `assign-issue`                 | Issues        | Assigns one or more GitHub users to a GitHub issue                                                                                                                                                                         |
| `add-comment`                  | Issues        | Adds a new comment to a GitHub issue or pull request                                                                                                                                                                      |
|                                |               |                                                                                                                                                                                                                            |
| `list-labels`                  | Labels        | Fetches the labels that exist in a GitHub repository with their name, color and description, page by page                                                                                                                  |
| `create-label`                 | Labels        | Creates a new label with a color and a description in a GitHub repository. To put it on an issue or pull request, use `update-issue`                                                                                       |
| `update-label`                 | Labels        | Changes the name, color and/or description of an existing label in a GitHub repository                                                                                                                                     |
| `delete-label`                 | Labels        | Deletes a label from a GitHub repository, and from every issue and pull request that has it. This action is irreversible                                                                                                   |
|                                |               |                                                                                                                                                                                                                            |
| `list-pull-requests`           | Pull Requests | Fetches all pull requests from a GitHub repository, page by page. Filter by state and sort options available                                                                                                               |
| `get-pull-request-details`     | Pull Requests | Fetches detailed information about a specific GitHub pull request by PR number                                                                                                                                             |
| `create-pull-request`          | Pull Requests | Creates a new pull request in a GitHub repository. Compares changes between two branches and creates a PR for review                                                                                                       |
| `update-pull-request`          | Pull Requests | Updates title, body, state, and base branch of an existing pull request                                                                                                                                                    |
| `list-pull-request-commits`    | Pull Requests | Lists all commits in a specific pull request with pagination support                                                                                                                                                       |
| `list-pull-request-files`      | Pull Requests | Lists all files changed in a specific pull request with diff information                                                                                                                                                   |
| `update-pull-request-state`    | Pull Requests | Updates the state of a pull request (open or closed)                                                                                                                                                                       |
| `merge-pull-request`           | Pull Requests | Merges a GitHub pull request only if PR is open, not draft, and has no conflicts                                                                                                                                           |
| `get-pull-request-reviews`     | Pull Requests | Lists all reviews for a specific GitHub pull request, page by page                                                                                                                                                         |
| `create-pull-request-review`   | Pull Requests | Creates a review for a GitHub pull request. Can approve, request changes, or add comments                                                                                                                                  |
| `request-pull-request-review`  | Pull Requests | Requests reviews from users and/or teams for a GitHub pull request                                                                                                                                                         |
| `dismiss-pull-request-review`  | Pull Requests | Dismisses a pull request review with a message explaining why it was dismissed                                                                                                                                             |
| `mark-pull-request-review`     | Pull Requests | Submits a pending pull request review by marking it with APPROVE, REQUEST_CHANGES, or COMMENT                                                                                                                              |
| `get-pull-request-comments`    | Pull Requests | Fetches all comments of a pull request: the normal conversation, and the comments on lines of code grouped by thread                                                                                                      |
| `reply-to-pull-request-comment` | Pull Requests | Replies to a comment on a line of code in a pull request, in the same thread                                                                                                                                              |
|                                |               |                                                                                                                                                                                                                            |
| `list-workflow-runs`           | Actions       | Lists the GitHub Actions runs (builds, tests, deployments) of a repository, newest first, with their status and result                                                                                                    |
| `get-workflow-run`             | Actions       | Fetches one GitHub Actions run with all its jobs and steps and their results                                                                                                                                               |
| `get-job-logs`                 | Actions       | Fetches the log of a GitHub Actions job: the lines before the last error, and a list of all error lines                                                                                                                   |
|                                |               |                                                                                                                                                                                                                            |
| `list-releases`                | Releases      | Fetches all releases in a GitHub repository, page by page                                                                                                                                                                  |
| `create-release`               | Releases      | Creates a GitHub release from an existing tag or creates a new tag and release                                                                                                                                             |
| `update-release`               | Releases      | Updates an existing GitHub release by release ID with new information                                                                                                                                                      |
| `delete-release`               | Releases      | Deletes a GitHub release by release ID. This action is irreversible                                                                                                                                                        |

---

## 📋 Changelog

### v2.2.0 (2026-12-30)

You do not need to log in again when you update from v2.0.0 or v2.1.0.

#### ✨ New Features

- **Labels**: See, create, change and delete the labels of a repository, with their colors and descriptions, with `list-labels`, `create-label`, `update-label` and `delete-label`

#### 🔄 Changes

- **Clearer errors**: The label, GitHub Actions, blame, fork and `commit-files` tools now also say which field is wrong when GitHub sends only a code, for example `name already exists`
- **Download links**: The links in this README always download the latest version

#### 🐛 Bug Fixes

- `update-issue` could not remove the last label from an issue or pull request

#### 📦 Dependencies

- **minimatch**: Updated from `^11.0.28` to `^11.0.31`
- **tsx**: Updated from `^4.23.16` to `^4.23.18`

#### 📊 Statistics

- **Total Tools**: 60 (increased from 56 in v2.1.0)

### v2.1.0 (2026-12-27)

You do not need to log in again when you update from v2.0.0.

#### ✨ New Features

- **Search**: Find code, repositories, issues and pull requests with `search-code`, `search-repositories`, `search-issues` and `search-pull-requests`
- **Comments**: Write comments with `add-comment`, read all comments of a pull request with `get-pull-request-comments`, and answer comments on lines of code with `reply-to-pull-request-comment`
- **GitHub Actions**: See runs and find out why one failed with `list-workflow-runs`, `get-workflow-run` and `get-job-logs`
- **Several files in one commit**: `commit-files` adds, changes and deletes files together. It replaces `commit-remote-file`
- **Fork and blame**: Fork a repository with `fork-repository`, and see who last changed a line with `get-file-blame`

#### 🔄 Changes

- **No more "use available GitHub tools"**: The server now tells Claude Code when to use its tools
- **Default branch**: `list-commits`, `get-file-content` and `repository-tree` use the default branch when you do not name one
- **Safer tools**: Every tool is marked as read-only, as adding something new, or as able to change or delete something, so AI apps can warn you before risky ones

#### 🐛 Bug Fixes

- `list-commits` returned commits without message, author and date
- `list-pull-request-commits` now also returns the message, author and date

#### 📦 Dependencies

- **minimatch**: Updated from `^11.0.27` to `^11.0.28`

#### 📊 Statistics

- **Total Tools**: 56 (increased from 44 in v2.0.0)

### v2.0.0 (2026-12-26)

#### ⚠️ What You Need to Do

- Quit all Claude apps before you start the new version
- Log in with GitHub once more: logins from v1.x no longer work

#### ✨ New Features

- **Safer login**: You log in by entering a short code on GitHub. The executable no longer contains any secret
- **Your login stays on your computer**: It is saved in the `.github-mcp` folder in your home folder, not in a database
- **Claude Code support**: The server now also runs on computers without Claude Desktop
- **Several Claude apps at once**: Claude Desktop and several Claude Code windows can use the tools at the same time

#### 🔄 Changes

- **Fewer permissions**: The server no longer asks to manage your organizations or edit your profile
- **Cleaner log**: Tokens are no longer printed

#### 📦 Dependencies

- **zod**: Updated from `^3.25.76` to `^4.6.7`
- **@modelcontextprotocol/sdk**: Updated from `^1.18.0` to `^1.32.3`
- **typescript**: Updated from `^5.9.2` to `^7.1.2`
- **axios**: Updated from `^1.12.2` to `^1.23.0`
- **express**: Updated from `^5.1.0` to `^5.3.0`
- **uuid**: Updated from `^13.0.0` to `^14.0.3`
- **minimatch**: Updated from `^10.0.3` to `^11.0.27`
- **Removed**: `mongodb`, `crypto-js`, `nodemon` and `ts-node`

### v1.3.0 (2025-09-17)

#### 🔄 Changes

- **Routing System**: Separated system and authentication routes for better code organization
    - Created dedicated `SystemRoutes.ts` for homepage functionality
    - Moved authentication endpoints to `/auth` prefix for cleaner URL structure
- **Error Handling**: Improved error reporting across all GitHub tool integrations
- **Type Safety**: Added `ToolsMap` interface for better TypeScript type definitions

#### 📦 Dependencies

- **axios**: Updated from `^1.11.0` to `^1.12.2`
- **mongodb**: Updated from `^6.18.0` to `^6.19.0`
- **uuid**: Updated from `^11.1.0` to `^13.0.0`
- **@modelcontextprotocol/sdk**: Updated from `^1.17.4` to `^1.18.0`
- **typescript**: Updated from `^5.8.3` to `^5.9.2`

#### 🧹 Code Quality

- **Removed Legacy Code**: Eliminated `toolHelpers.ts` in favor of `mcp-utils` package integration
- **Centralized Configuration**: All tool definitions now use dynamic parameter descriptions
- **Improved Maintainability**: Better separation of concerns between system and authentication logic

### v1.2.0 (2025-09-14)

#### ✨ New Features

- **Interactive Homepage**: Complete tool browser at `http://localhost:20253/` showcasing all 44+ GitHub MCP tools
- **Tool Categorization**: Organized tools by categories (Profile, Repositories, Branches, Issues, PRs, etc.) with
  modern glassmorphism UI
- **Statistics Dashboard**: Real-time stats showing tool counts, categories, and flexibility metrics
- **Enhanced Authentication Flow**: Redesigned success page with improved GitHub branding and mobile responsiveness

#### 🔄 Changes

- **Tool Architecture**: Refactored tool constants to include structured metadata and categorization
- **Parameter Descriptions**: Enhanced user-friendly descriptions for better tool understanding
- **Renamed tools**: Renamed get-all-collaborators → list-collaborators, list-files-in-repository → repository-tree,
  get-all-releases → list-releases for consistency

#### 📊 Statistics

- **Total Tools**: 44+ (organized across 9 categories)
- **New Routes**: Homepage (`/`) with comprehensive tool browser
- **UI/UX**: Modern responsive design with glassmorphism styling

### v1.1.0 (2025-07-29)

#### ✨ New Features

- **Release Management Tools**: Added complete GitHub release lifecycle management
    - `list-releases` - Paginated release listing with full metadata
    - `create-release` - Create releases from existing tags or new tags
    - `update-release` - Modify existing release information
    - `delete-release` - Remove releases (irreversible action)

#### 🔄 Changes

- Renamed `my-details` → `my-github-account` for consistency

#### 📊 Statistics

- **Total Tools**: 29 (increased from 25 in v1.0.0)
- **New Category**: Release management operations
- **API Coverage**: Extended GitHub REST API v4 support

### v1.0.0 (2025-07-19)

#### 🚀 Initial Release

- **25 GitHub API Tools** for AI agents
- **OAuth 2.0 Authentication** with GitHub
- **Repository Management** - CRUD operations, visibility, collaboration
- **Branch Operations** - Create, delete, list, set default
- **Issue Management** - Create, update, assign, state changes
- **File Operations** - Read content, commit files, list repository tree
- **Commit History** - List commits, get modifications

---

## 🔧 Features

- **🔐 OAuth Authentication**: Secure GitHub OAuth integration
- **🔍 Search**: Find code, repositories, issues, and pull requests
- **⚙️ GitHub Actions**: See runs and read the logs of failed jobs
- **📊 Repository Management**: Complete CRUD operations for repositories
- **🌳 Branch Operations**: Create, list, and manage branches
- **📝 Issue Tracking**: Full issue lifecycle management
- **🎨 Labels**: Create, change, and delete labels with colors and descriptions
- **🔀 Pull Request Management**: Create, review, merge, and manage pull requests
- **👥 Collaboration**: Manage collaborators and permissions
- **📁 File Operations**: Read, write, and commit files
- **🔄 Commit History**: Access and analyze commit data
- **🚀 Release Management**: Create and update releases
- **⚡ Real-time Updates**: Live synchronization with GitHub API

## 🛠️ Architecture

The server is structured with:

- **Tools**: Individual GitHub operation handlers
- **Services**: OAuth and API management
- **Utils**: Helper functions and constants
- **Types**: TypeScript type definitions
- **Config**: Environment and configuration management

## 🔍 API Coverage

This MCP server provides comprehensive coverage of GitHub's REST API v4, including:

- Repository operations
- Branch management
- Issue tracking
- Pull request management
- File operations
- Collaboration features
- Commit history
- Release management
- User profile management

## 👨‍💻 Tech Stack

- 🟦 **TypeScript** – Type-safe application development
- 📄 **GitHub API** – GitHub integration and data access
- 🧠 **MCP SDK** – Model Context Protocol server framework
- ✅ **Zod** – Schema-based input validation
- 🔐 **OAuth 2.0** – Secure authentication
- 🚀 **Express.js** – Web server framework

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/add-github-discussions` or
   `git checkout -b fix/oauth-callback-error`)
3. Commit your changes (`git commit -m 'Add GitHub Discussions API support'` or
   `git commit -m 'Fix OAuth callback redirect issue'`)
4. Push to the branch (`git push origin feature/add-github-discussions`)
5. Open a Pull Request

## 👨‍💻 Author

**Padmanabha Das**

- GitHub: [@chayan-1906](https://github.com/chayan-1906)
- LinkedIn: [Padmanabha Das](https://www.linkedin.com/in/padmanabha-das-59bb2019b/)
- Email: padmanabhadas9647@gmail.com

## 🌟 Show Your Support

If this project helped you, please give it a ⭐️!

## 📱 Connect With Me

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-blue)](https://www.linkedin.com/in/chayan-ranjan-das/)
[![GitHub](https://img.shields.io/badge/GitHub-Follow-black)](https://github.com/chayan-1906)

## 💡 Need More Tools?

If you need additional GitHub tools or features that aren't currently available, please let me know! I'm happy to extend
the functionality based on your requirements

## 🔗 License

MIT

---

<div align="center">
  <p>Made with ❤️ by Padmanabha Das</p>
  <p>⭐ Star this repo if you found it helpful!</p>
  <p><strong>Note:</strong> You need a GitHub account to use this server. Log in once at http://localhost:20253/auth after starting it.</p>
</div>
