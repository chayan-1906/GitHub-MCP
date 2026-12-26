import os from "os";
import path from "path";
import axios from "axios";
import fs from "fs/promises";
import { v4 as uuidv4 } from "uuid";
import { printInConsole, sendError } from "mcp-utils/utils";
import { transport } from "../server";
import { apis, buildHeader } from "../utils/apis";
import { constants } from "../utils/constants";
import { CLIENT_ID, PORT } from "../config/config";
import { IAccessTokenResponse, IDeviceCodeResponse, IDeviceLogin, ISavedLogin } from "../types/auth";

const loginFilePath: string = path.join(os.homedir(), constants.loginFolder, constants.loginFile);

// GitHub explains what went wrong in the body of a 4xx response, so only 5xx should throw
const gitHubLoginConfig = {
    headers: {Accept: 'application/json'},
    validateStatus: (status: number): boolean => status < 500,
};

// only the latest login page counts. opening a new one replaces the older one
let currentLogin: IDeviceLogin | null = null;

const sleep = (seconds: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

const saveLogin = async (accessToken: string): Promise<void> => {
    const {data} = await axios.get<{ id: number; login: string }>(apis.myGitHubAccountApi(), buildHeader(accessToken));
    const savedLogin: ISavedLogin = {accessToken, githubId: data.id, username: data.login};

    // only the user of this computer can open the folder and the file
    await fs.mkdir(path.dirname(loginFilePath), {recursive: true, mode: 0o700});
    await fs.writeFile(loginFilePath, JSON.stringify(savedLogin, null, 2), {encoding: 'utf8', mode: 0o600});
    await printInConsole(transport, `Logged in as ${savedLogin.username}`);
}

const getSavedLogin = async (): Promise<ISavedLogin | null> => {
    try {
        return JSON.parse(await fs.readFile(loginFilePath, 'utf8')) as ISavedLogin;
    } catch (error: any) {
        // no file means the user has not logged in yet
        if (error.code !== 'ENOENT') sendError(transport, new Error(`Failed to read the saved login: ${error.message}`), 'read-login');
        return null;
    }
}

const failLogin = (login: IDeviceLogin, message: string): void => {
    login.status = 'failed';
    login.message = message;
}

// asks GitHub again and again until the user approves, cancels, or the code expires
const waitForApproval = async (login: IDeviceLogin): Promise<void> => {
    let interval: number = login.interval;

    while (Date.now() < login.expiresAt) {
        await sleep(interval);
        if (currentLogin !== login) return;

        let data: IAccessTokenResponse;
        try {
            const response = await axios.post<IAccessTokenResponse>(
                apis.accessTokenApi(),
                {
                    client_id: CLIENT_ID,
                    device_code: login.deviceCode,
                    grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
                },
                gitHubLoginConfig,
            );
            data = response.data;
        } catch (error: any) {
            // the internet may be down for a moment, so keep trying until the code expires
            sendError(transport, new Error(`Failed to check the login: ${error.message}`), 'github-login');
            continue;
        }

        if (data.access_token) {
            await saveLogin(data.access_token);
            login.status = 'success';
            return;
        }

        if (data.error === 'authorization_pending') continue;
        if (data.error === 'slow_down') {
            interval = data.interval || interval + 5;
            continue;
        }
        if (data.error === 'access_denied') return failLogin(login, 'You cancelled the login on GitHub.');
        if (data.error === 'expired_token') break;
        return failLogin(login, data.error_description || 'GitHub did not accept the login.');
    }

    failLogin(login, 'The code has expired.');
}

const startDeviceLogin = async (): Promise<IDeviceLogin> => {
    const {data} = await axios.post<IDeviceCodeResponse>(
        apis.deviceCodeApi(),
        {client_id: CLIENT_ID, scope: constants.gitHubPermissions},
        gitHubLoginConfig,
    );
    if (!data.device_code) throw new Error(data.error_description || data.error || 'GitHub did not send a code');

    const login: IDeviceLogin = {
        id: uuidv4(),
        deviceCode: data.device_code,
        userCode: data.user_code,
        verificationUri: data.verification_uri,
        interval: data.interval,
        expiresAt: Date.now() + data.expires_in * 1000,
        status: 'waiting',
        message: '',
    };
    currentLogin = login;

    waitForApproval(login).catch((error: any) => {
        sendError(transport, new Error(`Failed to finish the login: ${error.message}`), 'github-login');
        failLogin(login, 'GitHub approved the login, but it could not be saved on this computer.');
    });

    return login;
}

const getDeviceLoginStatus = (loginId: string): Pick<IDeviceLogin, 'status' | 'message'> => {
    if (currentLogin?.id !== loginId) return {status: 'failed', message: 'This login page is no longer active.'};
    return {status: currentLogin.status, message: currentLogin.message};
}

const getGitHubAccessToken = async () => {
    const savedLogin: ISavedLogin | null = await getSavedLogin();

    if (!savedLogin?.accessToken) {
        return {
            accessToken: null,
            response: {
                content: [
                    {
                        type: 'text' as const,
                        text: `Please authenticate first in this link "http://localhost:${PORT}/auth" 🔑`,
                    },
                ],
            },
        };
    }

    return {
        accessToken: savedLogin.accessToken,
        response: {
            content: [
                {
                    type: 'text' as const,
                    text: 'Authenticated ✅',
                },
            ],
        },
    };
}

export { startDeviceLogin, getDeviceLoginStatus, getSavedLogin, getGitHubAccessToken };
