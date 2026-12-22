import { Mail } from 'lucide-react'
import { FaGithub } from 'react-icons/fa'

const LoginOptional = () => {
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api/v1'
    const resolvedApiUrl = new URL(apiBaseUrl, window.location.origin)
    const authBaseUrl = `${resolvedApiUrl.origin}${resolvedApiUrl.pathname.replace(/\/$/, '')}/auth`

    const startOAuth = (provider: 'google' | 'github') => {
        window.location.href = `${authBaseUrl}/${provider}`
    }

    return (
        <div className="mt-8">
            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-700"></div>
                </div>

                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-gray-900 px-3 text-gray-500">Or continue with</span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4">
                <button type="button" onClick={() => startOAuth('google')} className="flex items-center justify-center gap-2 py-3 rounded-lg border border-gray-700 text-white hover:bg-gray-800 transition">
                    <Mail size={18} />Google
                </button>

                <button type="button" onClick={() => startOAuth('github')} className="flex items-center justify-center gap-2 py-3 rounded-lg border border-gray-700 text-white hover:bg-gray-800 transition">
                    <FaGithub size={18} />GitHub
                </button>
            </div>
        </div>
    )
}

export default LoginOptional
