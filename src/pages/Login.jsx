import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth, getAuthError } from '../context/AuthContext'
import { AlertCircle, CheckCircle2, Loader2, Mail, Lock } from 'lucide-react'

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

export default function Login() {
  const { signIn, signInWithGoogle, signInWithMicrosoft, signInWithApple, sendResetEmail } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [socialLoading, setSocialLoading] = useState('')
  const [forgotMode, setForgotMode] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetMessage, setResetMessage] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem('footymath-remember-email')
    if (saved) {
      setEmail(saved)
      setRemember(true)
    }
  }, [])

  const storeEmail = (enabled) => {
    if (enabled) localStorage.setItem('footymath-remember-email', email)
    else localStorage.removeItem('footymath-remember-email')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }
    if (!validateEmail(email)) {
      setError('Please enter a valid email address.')
      return
    }
    setLoading(true)
    try {
      await signIn(email, password)
      storeEmail(remember)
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

  const handleResetSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResetMessage('')
    if (!resetEmail) {
      setError('Enter the email attached to your account.')
      return
    }
    if (!validateEmail(resetEmail)) {
      setError('Please enter a valid email address.')
      return
    }
    setLoading(true)
    try {
      await sendResetEmail(resetEmail)
      setResetMessage('Password reset email sent. Check your inbox.')
    } catch (err) {
      setError(getAuthError(err.code))
    } finally {
      setLoading(false)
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
              <h1 className="mt-3 text-4xl font-black tracking-tight">Elite player development</h1>
            </div>
          </div>
          <p className="text-sm leading-7 text-slate-200/80">
            Track performance across training, nutrition, recovery, and match analytics with AI-powered guidance designed for football players.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              'AI-powered coaching',
              'Nutrition planning',
              'Match analytics',
              'Recovery monitoring',
            ].map((item) => (
              <div key={item} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-semibold text-slate-100">{item}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] bg-white p-8 shadow-2xl border border-slate-200/70">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">Sign in</p>
            <h2 className="mt-3 text-3xl font-black text-slate-900">Return to your dashboard</h2>
            <p className="mt-2 text-sm text-slate-500">Use your account or continue with a professional provider below.</p>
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

          {!forgotMode ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-500">Email address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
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
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 pl-12 text-sm text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-sm text-slate-500">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  Remember me
                </label>
                <button type="button" onClick={() => setForgotMode(true)} className="font-semibold text-emerald-700 hover:text-emerald-600">
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-3xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? <><Loader2 className="inline-block h-4 w-4 animate-spin" /> Signing in...</> : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-500">Email address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 pl-12 text-sm text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              {resetMessage && <p className="text-sm text-emerald-700">{resetMessage}</p>}

              <div className="flex items-center justify-between">
                <button type="button" onClick={() => setForgotMode(false)} className="text-sm text-slate-500 hover:text-slate-700">
                  Back to sign in
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-3xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? <Loader2 className="inline-block h-4 w-4 animate-spin" /> : 'Send reset link'}
                </button>
              </div>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-slate-500">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-emerald-700 hover:text-emerald-600">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
