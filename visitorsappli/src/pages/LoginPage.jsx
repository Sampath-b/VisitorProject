import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Building2, Lock, User, LogIn, AlertCircle, Loader2, Info } from 'lucide-react'
import { loginUser } from '../api/visitorApi'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [info,     setInfo]     = useState('')
  const [loading,  setLoading]  = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setInfo('')
    setLoading(true)
    try {
      const res = await loginUser(username, password)
      login(res.data)
      navigate('/dashboard')
    } catch (err) {
      const msg = err.response?.data?.message
      if (err.response?.status === 401) {
        setError('Invalid username or password.')
      } else if (err.response?.status === 403) {
        setInfo(msg ?? 'Account not active. Contact admin.')
      } else {
        setError('Cannot reach server. Make sure Spring Boot is running on port 8080.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">

        {/* Header */}
        <div className="bg-blue-600 px-6 py-10 text-white flex flex-col items-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-36 h-36 bg-white/10 rounded-bl-full -translate-y-16 translate-x-16" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-700/50 rounded-tr-full translate-y-12 -translate-x-8" />
          <div className="h-16 w-16 bg-white/20 rounded-2xl flex items-center justify-center border border-white/30 mb-4 z-10">
            <Building2 className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight z-10">Access Portal</h1>
          <p className="text-blue-100 mt-1 text-sm z-10">Digital Visitor Management System</p>
        </div>

        <div className="p-8">
          {/* Error banner */}
          {error && (
            <div className="mb-5 flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" /><span>{error}</span>
            </div>
          )}
          {/* Pending / Rejected info banner */}
          {info && (
            <div className="mb-5 flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl text-sm">
              <Info className="h-4 w-4 shrink-0 mt-0.5" /><span>{info}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <input type="text" required autoComplete="username" placeholder="Enter your username"
                  value={username} onChange={e => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm
                             focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                             focus:bg-white hover:bg-slate-100 transition-all" />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <input type="password" required autoComplete="current-password" placeholder="••••••••"
                  value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm
                             focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                             focus:bg-white hover:bg-slate-100 transition-all" />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700
                         disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold
                         py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all">
              {loading
                ? <><Loader2 className="h-5 w-5 animate-spin" /> Signing in…</>
                : <><LogIn className="h-5 w-5" /> Sign in to Dashboard</>}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-slate-400">
            Default admin:&nbsp;
            <span className="font-bold text-slate-600">admin</span> /&nbsp;
            <span className="font-bold text-slate-600">admin</span>
          </p>

          <div className="mt-5 pt-5 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-500">
              Don&apos;t have an account?&nbsp;
              <Link to="/register" className="text-blue-600 font-semibold hover:underline">
                Sign up here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
