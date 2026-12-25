
import { Link } from 'react-router-dom'

const LoginFooter = () => {
    return (
        <div>
            {/* Footer */}
            <p className="text-center text-gray-500 text-sm mt-6">Don't have an account?{' '}
                <Link to='/register' className="text-indigo-400 hover:text-indigo-300 font-medium">
                    Sign up</Link>
            </p>
        </div>
    )
}

export default LoginFooter
