import { Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react'
import { useState, type FormEvent } from 'react'

interface LoginScreenProps {
  expectedUsername: string
  expectedPassword: string
  onLoginSuccess: () => void
}

export function LoginScreen({
  expectedUsername,
  expectedPassword,
  onLoginSuccess,
}: LoginScreenProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (
      username.trim() === expectedUsername.trim() &&
      password === expectedPassword
    ) {
      setErrorMsg('')
      onLoginSuccess()
    } else {
      setErrorMsg('Invalid username or password. Please check and try again.')
    }
  }

  return (
    <div className="studio-grid-bg flex min-h-screen items-center justify-center px-4 py-10">
      <div className="glass-panel w-full max-w-md rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <img
            src={`${import.meta.env.BASE_URL}youth-games-logo.jpg`}
            alt="Youth Games"
            className="h-20 w-20 rounded-full border-2 border-violet-300 object-cover shadow-lg"
          />
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[10px] font-bold tracking-widest text-violet-700 uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            3D Reels Studio Access
          </span>
          <h1 className="font-display gold-text-gradient mt-2 text-2xl font-bold">
            Studio Sign In
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Enter your administrator ID and password to open the 3D Game Video Generator.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-slate-600 uppercase">
              Username
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-violet-600" />
              <input
                type="text"
                autoComplete="username"
                required
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-violet-200 bg-white py-2.5 pr-3.5 pl-10 text-sm font-medium text-slate-900 outline-none focus:border-violet-600"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-slate-600 uppercase">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-violet-600" />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-violet-200 bg-white py-2.5 pr-10 pl-10 text-sm font-medium text-slate-900 outline-none focus:border-violet-600"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-violet-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="btn-gold w-full rounded-xl py-3 text-xs tracking-wider uppercase"
          >
            Login to Studio
          </button>
        </form>
      </div>
    </div>
  )
}
