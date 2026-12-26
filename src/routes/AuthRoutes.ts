import { Request, Response, Router } from "express";
import { sendError } from "mcp-utils/utils";
import { transport } from "../server";
import { IDeviceLogin, ISavedLogin } from "../types/auth";
import { successHtml } from "../templates/successHTML";
import { deviceLoginHtml } from "../templates/deviceLoginHTML";
import { getDeviceLoginStatus, getSavedLogin, startDeviceLogin } from "../services/OAuth";

const router = Router();

// shows the code the user has to enter on GitHub
router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const login: IDeviceLogin = await startDeviceLogin();

        const filledHtml = deviceLoginHtml
            .replace('{{userCode}}', login.userCode)
            .replace('{{verificationUri}}', login.verificationUri)
            .replace('{{loginId}}', login.id);

        res.send(filledHtml);
    } catch (error: any) {
        sendError(transport, new Error(`GitHub login error: ${error.message}`), 'github-login');
        res.status(500).send(`GitHub authentication failed: ${error.message}`);
    }
});

// the login page asks this every 2 seconds
router.get('/status/:loginId', (req: Request<{ loginId: string }>, res: Response): void => {
    res.json(getDeviceLoginStatus(req.params.loginId));
});

router.get('/success', async (req: Request, res: Response): Promise<void> => {
    const savedLogin: ISavedLogin | null = await getSavedLogin();
    if (!savedLogin) {
        res.redirect('/auth');
        return;
    }

    res.send(successHtml.replace('{{username}}', savedLogin.username));
});

export default router;
