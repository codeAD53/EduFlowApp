import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import type { User } from '../types'

const OAuthCallback = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { login } = useAuth()
  const queryString = searchParams.toString()

  useEffect(() => {
    const params = new URLSearchParams(queryString)
    const error = params.get('error')
    if (error) {
      toast.error(error)
      navigate('/login', { replace: true })
      return
    }

    const token = params.get('token')
    const encodedUser = params.get('user')
    if (!token || !encodedUser) {
      toast.error('OAuth authentication did not return a valid result')
      navigate('/login', { replace: true })
      return
    }

    try {
      const user = JSON.parse(encodedUser) as User
      login(token, user)
      navigate('/dashboard', { replace: true })
    } catch {
      toast.error('OAuth authentication result was invalid')
      navigate('/login', { replace: true })
    }
  }, [login, navigate, queryString])

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
      Completing authentication...
    </div>
  )
}

export default OAuthCallback
