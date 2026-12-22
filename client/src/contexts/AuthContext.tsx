import { createContext, useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "../types";
import { STORAGE_KEYS } from "../constants/StorageKEYS";

interface AuthContextTypes {
    user: User | null
    token: string | null
    isAuthenticated: boolean
    login: (token: string, user: User) => void
    logout: () => void
}

const AuthContext = createContext<AuthContextTypes | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {

    const [user, setUser] = useState<User | null>(()=>{
        const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
        if(!savedUser){
            return null;
        }
        try {
            return JSON.parse(savedUser) as User
        } catch {
            localStorage.removeItem(STORAGE_KEYS.USER)
            return null;
        }
         //This is called lazy initialization — you pass a function to useState that runs once on mount and reads localStorage directly. No useEffect, no cascading renders.
    });
    const [token, setToken] = useState<string | null>(()=>{
        return localStorage.getItem(STORAGE_KEYS.TOKEN)
        
    });
    

    const login = useCallback((token: string, user: User) => {
        localStorage.setItem(STORAGE_KEYS.TOKEN, token)
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user))
        setToken(token)
        setUser(user)
    }, [])

    const logout = useCallback(() => {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER)
        setToken(null)
        setUser(null)
    }, [])

    const contextValue = useMemo(() => ({
        user,
        token,
        isAuthenticated: !!token && !!user,
        login,
        logout
    }), [user, token, login, logout])

    return(
        <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
    )
}

export {AuthContext}


