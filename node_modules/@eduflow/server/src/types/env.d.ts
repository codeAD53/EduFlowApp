declare namespace NodeJS {
    interface ProcessEnv {
        PORT:string
        NODE_ENV:string
        DB_HOST:string
        DB_PORT:string
        DB_NAME:string
        DB_USER:string
        DB_PASSWORD:string
        JWT_SECRET:string
        JWT_EXPIRES_IN:string
        CORS_ORIGIN: string
        GEMINI_API_KEY:string
        GOOGLE_CLIENT_ID:string
        GOOGLE_CLIENT_SECRET:string
        GOOGLE_CALLBACK_URL:string
        GITHUB_CLIENT_ID:string
        GITHUB_CLIENT_SECRET:string
        GITHUB_CALLBACK_URL:string
        FRONTEND_URL:string
    }
}