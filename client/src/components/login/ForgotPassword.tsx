import React from 'react'
import { Link } from 'react-router-dom'

interface ForgotPasswordProps{
    rememberMe: boolean,
    onRemembered: React.ChangeEventHandler<HTMLInputElement>;
}
const ForgotPassword = ({rememberMe, onRemembered}: ForgotPasswordProps) => {
    return (
        <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-gray-400">
                <input type="checkbox" checked={rememberMe} onChange={onRemembered} className="rounded" />
                Remember Me
            </label>

            <Link to='/forgot-password' className="text-sm text-indigo-400 hover:text-indigo-300">Forgot Password?</Link>
        </div>
    )
}

export default ForgotPassword
