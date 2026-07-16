import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth, getAuthError } from '../context/AuthContext'
import { AlertCircle, CheckCircle2, Loader2, Mail, Lock, User } from 'lucide-react'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )
}

function MicrosoftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
      <rect x="3" y="3" width="8.5" height="8.5" fill="#f35325" />
      <rect x="12.5" y="3" width="8.5" height="8.5" fill="#81bc06" />
      <rect x="3" y="12.5" width="8.5" height="8.5" fill="#05a6f0" />
      <rect x="12.5" y="12.5" width="8.5" height="8.5" fill="#ffba00" />
    </svg>
  )
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
      <path fill="#000" d="M16.365 1.43c0 1.02-.4 2.01-1.12 2.75-.77.82-1.86 1.42-2.82 1.2-.1-.81.26-1.66.87-2.22.6-.55 1.6-1.04 2.72-.93.04.01.08.02.13.01zM20.67 10.29c-.02-2.2.88-3.86 2.59-5.08-1.07-1.58-2.72-2.54-4.32-2.58-1.83-.06-3.56 1.07-4.49 1.07-.97 0-2.49-1.04-4.1-1.01C7 2.86 4.73 4.42 3.68 6.38 1.2 9.8 2.28 15.24 3.74 18.18c1.1 2.1 2.41 4.45 4.2 4.36 1.72-.09 2.38-1.12 4.48-1.12 2.08 0 2.68 1.12 4.3 1.08 1.82-.05 2.96-2.08 4.05-4.17 1.38-2.68 1.95-5.29 1.98-5.42-.05-.02-3.83-1.47-3.85-5.3z" />
    </svg>
  )
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export default function Register() {
  const { register, signInWithGoogle, signInWithMicrosoft, signInWithApple } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [socialLoading, setSocialLoading] = useState('')

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!form.name || !form.email || !form.password || !form.confirm) {
      setError('Please complete all fields.')
      return
    }
    if (!validateEmail(form.email)) {
      setError('Please enter a valid email address.')
      return
    }
    if (form.password.length < 8) {
      setError('Password should be at least 8 characters.')
      return
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      await register(form.email, form.password, form.name)
      setSuccess('Account created successfully! Redirecting...')
      navigate('/dashboard')
    } catch (err) {
      setError(getAuthError(err.code))
    } finally {
      setLoading(false)
    }
  }

  const handleSocial = async (provider) => {
    setError('')
    setSuccess('')
    setSocialLoading(provider)
    try {
      if (provider === 'google') await signInWithGoogle()
      if (provider === 'microsoft') await signInWithMicrosoft()
      if (provider === 'apple') await signInWithApple()
      navigate('/dashboard')
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') setError(getAuthError(err.code))
    } finally {
      setSocialLoading('')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute left-[-10%] top-10 h-80 w-80 rounded-full bg-emerald-600/20 blur-3xl" />
      <div className="absolute right-0 bottom-10 h-96 w-96 rounded-full bg-cyan-700/20 blur-3xl" />

      <div className="relative z-10 w-full max-w-6xl mx-auto grid gap-8 lg:grid-cols-[1.1fr_0.9fr] items-center">
        <div className="rounded-[2rem] border border-white/10 bg-white/10 p-8 shadow-2xl backdrop-blur-xl text-white">
          <div className="flex items-center gap-4 mb-6">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-white/10 text-3xl">
              ⚽
            </div>
            <div>
              <p className="uppercase tracking-[0.35em] text-sm text-slate-200/80">FootyMath Pro</p>
              <h1 className="mt-3 text-4xl font-black tracking-tight">Power your development journey</h1>
            </div>
          </div>
          <p className="text-sm leading-7 text-slate-200/80">
            Build a smarter training routine with personalized nutrition, match tracking, and AI-driven feedback that adapts to your player profile.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              'Match analytics',
              'Nutrition planning',
              'Training consistency',
              'Recovery coaching',
            ].map((item) => (
              <div key={item} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-semibold text-slate-100">{item}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] bg-white p-8 shadow-2xl border border-slate-200/70">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">Create account</p>
            <h2 className="mt-3 text-3xl font-black text-slate-900">Start improving today</h2>
            <p className="mt-2 text-sm text-slate-500">Create your account with email or continue with Google, Microsoft, or Apple.</p>
          </div>

          {error && (
            <div className="mb-5 rounded-3xl bg-red-50 p-4 text-sm text-red-700 border border-red-200 flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-4 w-4 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-3xl bg-emerald-50 p-4 text-sm text-emerald-700 border border-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
              <span>{success}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleSocial('google')}
              disabled={socialLoading !== ''}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {socialLoading === 'google' ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
              Continue with Google
            </button>
            <button
              type="button"
              onClick={() => handleSocial('microsoft')}
              disabled={socialLoading !== ''}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {socialLoading === 'microsoft' ? <Loader2 className="h-4 w-4 animate-spin" /> : <MicrosoftIcon />}
              Continue with Microsoft
            </button>
            <button
              type="button"
              onClick={() => handleSocial('apple')}
              disabled={socialLoading !== ''}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {socialLoading === 'apple' ? <Loader2 className="h-4 w-4 animate-spin" /> : <AppleIcon />}
              Continue with Apple
            </button>
          </div>

          <div className="relative my-7">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-3 text-xs font-semibold text-slate-500">OR</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-500">Full name</label>
              <div className="relative">
                <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={form.name}
                  onChange={set('name')}
                  placeholder="John Doe"
                  required
                  autoComplete="name"
                  className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 pl-12 text-sm text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-500">Email address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={set('email')}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 pl-12 text-sm text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-500">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={form.password}
                  onChange={set('password')}
                  placeholder="Minimum 8 characters"
                  required
                  autoComplete="new-password"
                  className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 pl-12 text-sm text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-500">Confirm password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={form.confirm}
                  onChange={set('confirm')}
                  placeholder="Repeat your password"
                  required
                  autoComplete="new-password"
                  className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 pl-12 text-sm text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-3xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? <><Loader2 className="inline-block h-4 w-4 animate-spin" /> Creating account...</> : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-emerald-700 hover:text-emerald-600">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
