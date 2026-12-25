import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db/index.ts";
import type{ RegisterInput, LoginInput, JWTPayload, AuthResponse } from "../types/auth.types.ts";
import { SALT_CONSTANTS } from "../constants/Salt_constants.ts";
import { AppError } from "../middlewares/error.middleware.ts";
import { env } from "../config/env.ts";

//Shared helper - avoids duplicating the JWT sign logic in every auth flow

export const signToken = (payload:JWTPayload):string => {
    return jwt.sign(payload, env.JWT_SECRET as jwt.Secret, {expiresIn: env.JWT_EXPIRES_IN || '7d'} as jwt.SignOptions);
};

export interface OAuthIdentity {
    provider: 'google' | 'github';
    providerId: string;
    email: string;
    name?: string;
}

export const oauthLoginUser = async (identity: OAuthIdentity): Promise<AuthResponse> => {
    const normalizedEmail = identity.email.trim().toLowerCase();
    const result = await pool.query(
        `SELECT user_id, name, email
         FROM users
         WHERE email = $1 OR (oauth_provider = $2 AND oauth_provider_id = $3)
         LIMIT 1`,
        [normalizedEmail, identity.provider, identity.providerId]
    );

    let dbUser;
    if (result.rows.length > 0) {
        dbUser = result.rows[0];
        await pool.query(
            `UPDATE users
             SET oauth_provider = COALESCE(oauth_provider, $1),
                 oauth_provider_id = COALESCE(oauth_provider_id, $2)
             WHERE user_id = $3`,
            [identity.provider, identity.providerId, dbUser.user_id]
        );
    } else {
        const inserted = await pool.query(
            `INSERT INTO users (name, email, password, oauth_provider, oauth_provider_id)
             VALUES ($1, $2, NULL, $3, $4)
             RETURNING user_id, name, email`,
            [identity.name || normalizedEmail.split('@')[0], normalizedEmail, identity.provider, identity.providerId]
        );
        dbUser = inserted.rows[0];
    }

    const token = signToken({ id: dbUser.user_id, email: dbUser.email });
    return {
        token,
        user: { id: dbUser.user_id, name: dbUser.name, email: dbUser.email }
    };
};

//Register
export const registerUser = async (input:RegisterInput):Promise<AuthResponse> => {
        const {name, email, password} = input;
        //Check if email already exist 
        const normalizedEmail = email.trim().toLowerCase();

        //Hash password
        const salt = await bcrypt.genSalt(SALT_CONSTANTS);
        const hashedPassword = await bcrypt.hash(password, salt);

        //Insert User
        let result;
        try {
             result = await pool.query(
                'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING user_id, name, email',[name, normalizedEmail, hashedPassword]
             )
        } catch(err:unknown) {
            if(typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        (err as {code?: string}).code === '23505'
    ){
           throw new AppError("Email already exists",409);
        }
            throw err;
        }

        const dbUser = result!.rows[0];

        //Generate token
            const token = signToken({id: dbUser.user_id, email: dbUser.email});
            return {token, user:{
                id: dbUser.user_id,
                name: dbUser.name,
                email: dbUser.email
            }}
}

export const loginUser = async (input:LoginInput):Promise<AuthResponse> => {
    const {email,password} = input;
    
    //Check user exists
    const normalizedEmail = email.trim().toLowerCase();

         const result = await pool.query(
        'SELECT user_id, name, email, password FROM users WHERE email= $1',[normalizedEmail]
    )       
        
    if(result.rows.length === 0){
        throw new AppError('Invalid email or password',401);
    }
    const dbUser = result.rows[0];

    //Compare Password
    if (!dbUser.password) {
        throw new AppError("Invalid email or password",401);
    }
    const isMatch = await bcrypt.compare(password,dbUser.password);
    if(!isMatch){
        throw new AppError("Invalid email or password",401);
    }

    //Generate Token
    const token = signToken({id: dbUser.user_id, email: dbUser.email});

    return {token,
        user: {
            id: dbUser.user_id,
            name: dbUser.name,
            email: dbUser.email
        }
    }
}