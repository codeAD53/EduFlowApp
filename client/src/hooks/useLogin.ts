import React, { useEffect, useState } from "react"
import { STORAGE_KEYS } from "../constants/StorageKEYS"
import { useAuth } from "./useAuth";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {login as loginService} from '../services/auth.services'
import type { AxiosError } from "axios";

export const useLogin = () => {
    //lazy initializer - reads localstorage at read time, not at module time
    const [formData, setFormData] = useState(()=>({
        email: localStorage.getItem(STORAGE_KEYS.REMEMBER_ME) || '',
        password: ''
    }))
    const [isLoading, setIsLoading] = useState(false);
   
    const [rememberMe,setRememberMe] = useState(()=>Boolean(localStorage.getItem(STORAGE_KEYS.REMEMBER_ME))); //Boolean(null) -> false

    const {isAuthenticated, login} = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    useEffect(()=>{
        if(isAuthenticated) navigate('/dashboard');
    },[isAuthenticated, navigate]);

    const validationEmail = (email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    const handleChange = (e:React.ChangeEvent<HTMLInputElement>) => {
        setFormData((prev)=>({...prev, [e.target.name]: e.target.value}));
    }

    const handleSubmit = async (e:React.FormEvent) => {
        e.preventDefault();
        if(isLoading) return;
        const trimmedEmail = formData.email.trim();
        if(!validationEmail(trimmedEmail)){
            toast.error("Please enter a email address");
            return;
        }
        setIsLoading(true);

        try{
            const data = await loginService(trimmedEmail, formData.password);
            login(data.token, data.user);
            if(rememberMe){
                localStorage.setItem(STORAGE_KEYS.REMEMBER_ME,trimmedEmail);
            }else{
                localStorage.removeItem(STORAGE_KEYS.REMEMBER_ME);
            }
            toast.success(`Welcome Back ${data.user.name}`);
            //redirect back to where the user was trying to go, or dashboard
            const from = (location.state as {from?: string})?.from || '/dashboard';
            navigate(from);
        }catch(err){
            const error = err as AxiosError<{message: string}>;
            toast.error(error?.response?.data?.message || 'Login Failed. Please check your credentials');
        }finally{
            setIsLoading(false);
        }
    };

    return {
        formData,setFormData,
        isLoading,handleChange, handleSubmit,
        rememberMe,setRememberMe
    }

}