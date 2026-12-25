import { motion } from 'framer-motion'
import LoginOptional from './LoginOptional'
import Loader from '../common/Loader'
import { Eye, EyeOff } from 'lucide-react'
import type { ChangeEventHandler, FormEventHandler } from 'react'
import LoginFooter from './LoginFooter'
import ForgotPassword from './ForgotPassword'
import { useLogin } from '../../hooks/useLogin'

interface LoginCardProps {
    onSubmitting: FormEventHandler<HTMLFormElement>;
    isLoading: boolean;
    showPassword?: boolean;
    valueEmail: string;
    valuePassword: string;
    onShowPassword: () => void;
    onHandleChange: ChangeEventHandler<HTMLInputElement>;
}
const LoginCard = ({
    isLoading,
    showPassword,
    valueEmail,
    valuePassword,
    onShowPassword,
    onSubmitting,
    onHandleChange,
}: LoginCardProps) => {
    const { rememberMe,
        setRememberMe, } = useLogin();
    return (
        <div>
            <motion.div initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }} className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
                <div className="w-full max-w-md">
                    {/* Logo */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-white">EduFlow</h1>
                        <p className="text-gray-400 mt-2">Welcome Back</p>
                    </div>

                    {/* Login Card */}
                    <div className="backdrop-blur-xl
bg-white/5
border border-white/10
shadow-2xl
rounded-2xl
p-8">
                        <h2 className="text-xl font-semibold text-white mb-6">Sign in to your account</h2>

                        <form onSubmit={onSubmitting} className="space-y-4">

                            {/* Email */}

                            <div>
                                <label htmlFor="email" className="block text-sm font-semibold text-gray-400 mb-1 ">Email</label>
                                <input id="email" type="email" name="email" autoComplete="email" disabled={isLoading} value={valueEmail} onChange={onHandleChange} placeholder="you@example.com" required
                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed transition"
                                />
                            </div>

                            {/* Password */}
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-gray-400 mb-1">Password</label>
                                <div className="relative">
                                    <input id='password' type={showPassword ? 'text' : "password"} name="password" value={valuePassword} disabled={isLoading} onChange={onHandleChange}
                                        autoComplete="current-password"
                                        placeholder="••••••••" minLength={8}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none disabled:cursor-not-allowed focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" required
                                    />

                                    <button type="button"
                                        aria-label={showPassword ? 'Hide-Password' : 'Show-Password'} onClick={onShowPassword} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-indigo-400 hover:text-indigo-300">
                                        {showPassword ? <EyeOff size={20} strokeWidth={1.75} /> : <Eye size={20} strokeWidth={1.75} />}
                                    </button>
                                </div>
                            </div>

                            <ForgotPassword rememberMe={rememberMe} onRemembered={(event) => setRememberMe(event.target.checked)} />
                            {/* Submit */}
                            <button type="submit" disabled={isLoading} className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition mt-2">
                                {isLoading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <Loader />
                                        Signing in.... </span>
                                ) : (
                                    'Sign in'
                                )}
                            </button>
                        </form>

                        <LoginOptional />

                        <LoginFooter />

                    </div>
                </div>
            </motion.div>
        </div>
    )
}

export default LoginCard
