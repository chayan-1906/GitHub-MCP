// deviceCodeApi:: https://github.com/login/device/code
export interface IDeviceCodeResponse {
    device_code: string;
    user_code: string;
    verification_uri: string;
    expires_in: number;
    interval: number;
    error?: string;
    error_description?: string;
}

// accessTokenApi:: https://github.com/login/oauth/access_token
export interface IAccessTokenResponse {
    access_token?: string;
    interval?: number;
    error?: string;
    error_description?: string;
}

export type TDeviceLoginStatus = 'waiting' | 'success' | 'failed';

export interface IDeviceLogin {
    id: string;
    deviceCode: string;
    userCode: string;
    verificationUri: string;
    interval: number;
    expiresAt: number;
    status: TDeviceLoginStatus;
    message: string;
}

// saved in ~/.github-mcp/auth.json
export interface ISavedLogin {
    accessToken: string;
    githubId: number;
    username: string;
}
