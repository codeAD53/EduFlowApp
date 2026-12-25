const GITHUB_AUTHORIZE_URL = 'https://github.com/login/oauth/authorize';
const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';
const GITHUB_USER_URL = 'https://api.github.com/user';
const GITHUB_EMAILS_URL = 'https://api.github.com/user/emails';

export function getGithubAuthorizationURL(): string {
    const params = new URLSearchParams({
        client_id: process.env.GITHUB_CLIENT_ID!,
        redirect_uri: process.env.GITHUB_CALLBACK_URL!,
        scope: 'read:user user:email',
    });

    return `${GITHUB_AUTHORIZE_URL}?${params.toString()}`;
}

export async function verifyGitubCode(code:string) {
    const tokenResponse = await fetch(GITHUB_TOKEN_URL, {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            client_id: process.env.GITHUB_CLIENT_ID!,
            client_secret: process.env.GITHUB_CLIENT_SECRET!,
            code,
            redirect_uri: process.env.GITHUB_CALLBACK_URL!,
        }).toString(),
    });

    if (!tokenResponse.ok) {
        const errorBody = await tokenResponse.text();
        console.error('GitHub token exchange failed:', errorBody);

        throw new Error('Failed to exhange GitHub authorization code');
    }

    const tokenData = await tokenResponse.json();
    if(!tokenData.access_token){
        throw new Error("GitHub did not return an access token.");
    }
    const accessToken = tokenData.access_token;

    const userResponse = await fetch(GITHUB_USER_URL, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
        },
    });

    if(!userResponse.ok){
        throw new Error('Failed to fetch GitHub user');
    }

    const gitHubUser = await userResponse.json();

    const emailResponse = await fetch(
        GITHUB_EMAILS_URL, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: 'application/vnd.github+json',
                'X-GitHub-Api-Version': '2022-11-28',
            },
        }
    );

    if(!emailResponse.ok) {
        throw new Error("Failed to fetch GitHub Email");
    }
    const emails: Array<{ email: string; primary: boolean; verified: boolean }> = await emailResponse.json();
    const primaryEmail = emails.find(
        (email: { email: string; primary: boolean; verified: boolean }) => email.primary && email.verified
    );

    if(!primaryEmail?.email){
        throw new Error('No verified GitHub email address found.');
    }

    return {
        providerId: String(gitHubUser.id),
        email: primaryEmail.email,
        name: gitHubUser.name ||
                gitHubUser.login ||
                primaryEmail.email.split(`@`)[0],
        picture: gitHubUser.avatar_url,
    };
}
