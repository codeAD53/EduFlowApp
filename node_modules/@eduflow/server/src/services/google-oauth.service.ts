import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_CALLBACK_URL,
);

export function getGoogleAuthorizationUrl():string {
    return googleClient.generateAuthUrl({
        access_type: 'offline',
        scope: ['openid','email','profile'],
        prompt: 'select_account',
    });
}

export async function verifyGoogleCode(code:string) {
    const { tokens } = await googleClient.getToken(code);

    if(!tokens.id_token){
        throw new Error('Google did not return an ID token');
    }

    const audience = process.env.GOOGLE_CLIENT_ID;
    if (!audience) {
        throw new Error('GOOGLE_CLIENT_ID is not configured');
    }

    const ticket = await googleClient.verifyIdToken({
        idToken: tokens.id_token,
        audience,
    });

    const payload = ticket.getPayload();
    if(!payload){
        throw new Error('Invalid Google identity');
    }

    if(!payload.sub || !payload.email){
        throw new Error('Invalid Google information is incomplete')
    }
    return {
        providerId: payload.sub,
        email: payload.email,
        name: payload.name || payload.email.split('@')[0],
        picture: payload.picture,
    };
}