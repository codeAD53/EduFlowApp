import type { Request, Response } from "express";
import { registerUser, loginUser } from "../services/auth.service.ts";
import { oauthLoginUser } from "../services/auth.service.ts";
import { getGoogleAuthorizationUrl, verifyGoogleCode } from "../services/google-oauth.service.ts";
import { getGithubAuthorizationURL, verifyGitubCode } from "../services/github-oauth.service.ts";

const frontendUrl = () => process.env.FRONTEND_URL || process.env.CORS_ORIGIN || 'http://localhost:5173';

const redirectOAuthResult = (res: Response, result: Awaited<ReturnType<typeof oauthLoginUser>>) => {
    const params = new URLSearchParams({
        token: result.token,
        user: JSON.stringify(result.user),
    });
    res.redirect(`${frontendUrl().replace(/\/$/, '')}/oauth/callback?${params.toString()}`);
};

const redirectOAuthError = (res: Response, error: unknown) => {
    const message = error instanceof Error ? error.message : 'OAuth authentication failed';
    const params = new URLSearchParams({ error: message });
    res.redirect(`${frontendUrl().replace(/\/$/, '')}/oauth/callback?${params.toString()}`);
};

export const googleAuthorization = (_req: Request, res: Response): void => {
    res.redirect(getGoogleAuthorizationUrl());
};

export const googleCallback = async (req: Request, res: Response): Promise<void> => {
    try {
        const code = typeof req.query.code === 'string' ? req.query.code : '';
        if (!code) throw new Error('Google authorization code is missing');
        const identity = await verifyGoogleCode(code);
        const googleName = typeof identity.name === 'string' && identity.name
            ? identity.name
            : (identity.email.split('@')[0] || 'EduFlow user');
        redirectOAuthResult(res, await oauthLoginUser({
            provider: 'google',
            providerId: identity.providerId,
            email: identity.email,
            name: googleName
        }));
    } catch (error) {
        redirectOAuthError(res, error);
    }
};

export const githubAuthorization = (_req: Request, res: Response): void => {
    res.redirect(getGithubAuthorizationURL());
};

export const githubCallback = async (req: Request, res: Response): Promise<void> => {
    try {
        const code = typeof req.query.code === 'string' ? req.query.code : '';
        if (!code) throw new Error('GitHub authorization code is missing');
        const identity = await verifyGitubCode(code);
        const githubName = typeof identity.name === 'string' && identity.name
            ? identity.name
            : (identity.email.split('@')[0] || 'EduFlow user');
        redirectOAuthResult(res, await oauthLoginUser({
            provider: 'github',
            providerId: identity.providerId,
            email: identity.email,
            name: githubName
        }));
    } catch (error) {
        redirectOAuthError(res, error);
    }
};


export const register = async (req:Request, res:Response):Promise<void> => {
        const result = await registerUser(req.body);
        res.status(201).json({
            success: true,
            data: result
        })
}

export const login = async (req:Request, res:Response):Promise<void> => {
    
        const result = await loginUser(req.body);
        res.status(200).json({ //200ok to keep API semantics correct (201 creates login resource)
            success: true,
            data: result
        });
};