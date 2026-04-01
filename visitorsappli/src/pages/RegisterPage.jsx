import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Building2, User, Lock, UserPlus, AlertCircle,
  CheckCircle2, Loader2, Eye, EyeOff, ShieldCheck, Info,
} from 'lucide-react'
import { registerUser } from '../api/visitorApi'

// Only ADMIN and SECURITY — no USER role
const ROLES = [
  { value: 'SECURITY', label: 'Security',
    desc: 'Can access Dashboard & Add Visitor only' },
  { value: 'ADMIN',    label: 'Admin',
    desc: 'Full access including Visitor Log & User Management' },
]

function getStrength(p) {
  if (!p) return null
  let s = 0
  if (p.length >= 6)           s++
  if (p.length >= 10)          s++
  if (/[A-Z]/.test(p))         s++
  if (/[0-9]/.test(p))         s++
  if (/[^A-Za-z0-9]/.test(p))  s++
  if (s <= 1) return { label: 'Weak',   bar: 'w-1/4',  color: 'bg-red-500',   text: 'text-red-500'   }
  if (s <= 2) return { label: 'Fair',   bar: 'w-2/4',  color: 'bg-amber-400', text: 'text-amber-500' }
  if (s <= 3) return { label: 'Good',   bar: 'w-3/4',  color: 'bg-blue-500',  text: 'text-blue-500'  }
  return               { label: 'Strong', bar: 'w-full', color: 'bg-green-500', text: 'text-green-600' }
}

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: '', password: '', confirmPassword: '', role: 'SECURITY',
  })
  const [showPass,    setShowPass]    = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState('')
  const [success,     setSuccess]     = useState(false)
  const navigate = useNavigate()

  const strength = getStrength(form.password)
  const mismatch = form.confirmPassword && form.password !== form.confirmPassword

  const onChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.username.trim().length < 3) { setError('Username must be at least 3 characters.'); return }
    if (form.password.length < 4)        { setError('Password must be at least 4 characters.'); return }
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return }

    setLoading(true)
    try {
      await registerUser(form.username.trim(), form.password, form.role)
      setSuccess(true)
    } catch (err) {
      const msg = err.response?.data?.message
      if      (err.response?.status === 409) setError(msg ?? 'Username already exists.')
      else if (err.response?.status === 400) setError(msg ?? 'Invalid input. Please check your details.')
      else setError('Cannot reach server. Make sure Spring Boot is running on port 8080.')
    } finally {
      setLoading(false)
    }
  }

  /* ── Success screen ── */
  if (success) return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-10 flex flex-col items-center text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-5">
          <CheckCircle2 className="w-11 h-11 text-green-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Registration Submitted!</h2>
        <p className="text-slate-600 text-sm mt-3 leading-relaxed">
          Account for&nbsp;<span className="font-bold text-slate-800">{form.username}</span>&nbsp;
          created with role&nbsp;<span className="font-bold text-blue-600">{form.role}</span>.
        </p>
        <div className="mt-4 w-full p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-left">
          <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-700 leading-relaxed">
            Your account is <strong>pending admin approval</strong>. You can log in once
            an admin approves your account.
          </p>
        </div>
        <Link to="/"
          className="mt-6 w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition-all">
          Go to Login
        </Link>
      </div>
    </div>
  )

  /* ── Register form ── */
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">

        {/* Header */}
        <div className="bg-blue-600 px-6 py-8 text-white flex flex-col items-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-36 h-36 bg-white/10 rounded-bl-full -translate-y-16 translate-x-16" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-700/50 rounded-tr-full translate-y-12 -translate-x-8" />
          <div className="h-14 w-14 bg-white/20 rounded-2xl flex items-center justify-center border border-white/30 mb-3 z-10">
            <Building2 className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-xl font-bold z-10">Create Account</h1>
          <p className="text-blue-100 mt-1 text-sm z-10">Visitor Management System</p>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-5 flex items-start gap-2 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" /><span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Username */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Username <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <input type="text" name="username" required autoComplete="username"
                  placeholder="Choose a username (min 3 chars)"
                  value={form.username} onChange={onChange}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl
                             text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500
                             focus:border-transparent focus:bg-white hover:bg-slate-100 transition-all" />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Password <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <input type={showPass ? 'text' : 'password'} name="password" required
                  autoComplete="new-password" placeholder="Min. 4 characters"
                  value={form.password} onChange={onChange}
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl
                             text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500
                             focus:border-transparent focus:bg-white hover:bg-slate-100 transition-all" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {strength && (
                <div className="space-y-1">
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-300 ${strength.color} ${strength.bar}`} />
                  </div>
                  <p className={`text-xs font-semibold ${strength.text}`}>{strength.label} password</p>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Confirm Password <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <input type={showConfirm ? 'text' : 'password'} name="confirmPassword" required
                  autoComplete="new-password" placeholder="Re-enter your password"
                  value={form.confirmPassword} onChange={onChange}
                  className={`w-full pl-10 pr-10 py-2.5 bg-slate-50 border rounded-xl text-slate-900 text-sm
                              focus:outline-none focus:ring-2 focus:border-transparent focus:bg-white
                              hover:bg-slate-100 transition-all
                              ${mismatch ? 'border-red-300 focus:ring-red-400' : 'border-slate-200 focus:ring-blue-500'}`} />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {mismatch && <p className="text-xs text-red-500 font-medium">Passwords do not match</p>}
            </div>

            {/* Role — card selector */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Role <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {ROLES.map(r => (
                  <label key={r.value}
                    className={`relative flex flex-col p-3 rounded-xl border-2 cursor-pointer transition-all ${
                      form.role === r.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    }`}>
                    <input type="radio" name="role" value={r.value}
                      checked={form.role === r.value} onChange={onChange} className="sr-only" />
                    <div className="flex items-center gap-1.5 mb-1">
                      <ShieldCheck className={`h-4 w-4 ${form.role === r.value ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className={`text-sm font-bold ${form.role === r.value ? 'text-blue-700' : 'text-slate-700'}`}>
                        {r.label}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 leading-snug">{r.desc}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading || !!mismatch}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700
                         disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold
                         py-2.5 rounded-xl shadow-md transition-all mt-2">
              {loading
                ? <><Loader2 className="h-5 w-5 animate-spin" /> Creating account…</>
                : <><UserPlus className="h-5 w-5" /> Create Account</>}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-500">
              Already have an account?&nbsp;
              <Link to="/" className="text-blue-600 font-semibold hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
