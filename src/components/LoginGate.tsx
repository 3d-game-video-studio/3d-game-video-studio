import { motion } from 'framer-motion'
import { Eye, EyeOff, Lock, ShieldAlert, Sparkles } from 'lucide-react'
import { useState, type FormEvent } from 'react'

interface LoginGateProps {
  expectedUsername: string
  expectedPassword: string
  onLoginSuccess: (rememberDevice: boolean) => void
}

export function LoginGate({
  expectedUsername,
  expectedPassword,
  onLoginSuccess,
}: LoginGateProps) {
  const [username, setUsername] = useState(expectedUsername)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberDevice, setRememberDevice] = useState(true)
  const [error, setError] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (
      username.trim() === expectedUsername &&
      password === expectedPassword
    ) {
      setError('')
      onLoginSuccess(rememberDevice)
    } else {
      setError('Invalid Owner Login ID or Password.')
    }
  }

  return (
    <div className="studio-grid-bg flex min-h-screen w-full items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="glass-panel relative w-full max-w-md overflow-hidden rounded-3xl p-7 sm:p-9"
      >
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-amber-300 via-amber-500 to-orange-500" />

        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300 bg-amber-50 shadow-sm">
            <Sparkles className="h-7 w-7 text-amber-600" />
          </div>
          <p className="text-[11px] font-bold tracking-[0.28em] text-amber-700 uppercase">
            Personal Production Suite
          </p>
          <h1 className="font-display gold-text-gradient mt-2 text-2xl font-bold tracking-wide sm:text-3xl">
            3D GAME &amp; VIDEO STUDIO
          </h1>
          <p className="mt-2 text-xs text-stone-600">
            Authorized studio owner access only. No public registration.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="owner-id"
              className="mb-1.5 block text-xs font-semibold tracking-wider text-stone-700 uppercase"
            >
              Username / Login ID
            </label>
            <input
              id="owner-id"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter owner ID"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm text-stone-900 placeholder-stone-400 transition outline-none focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="owner-password"
              className="mb-1.5 block text-xs font-semibold tracking-wider text-stone-700 uppercase"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="owner-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter studio password"
                className="w-full rounded-xl border border-stone-300 bg-stone-50 py-3 pr-12 pl-4 text-sm text-stone-900 placeholder-stone-400 transition outline-none focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-stone-500 transition hover:bg-stone-200/70 hover:text-amber-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-stone-700">
            <input
              type="checkbox"
              checked={rememberDevice}
              onChange={(e) => setRememberDevice(e.target.checked)}
              className="h-4 w-4 rounded border-stone-300 accent-amber-600"
            />
            Keep me logged in on this device (don&apos;t ask again)
          </label>

          {error && (
            <p className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-gold mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm tracking-wide uppercase"
          >
            <Lock className="h-4 w-4" />
            Enter Studio Dashboard
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-[11px] leading-relaxed text-stone-700">
          <div className="mb-1 flex items-center gap-1.5 font-semibold text-amber-800">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            Local Access Gate Notice
          </div>
          <p className="text-stone-600">
            This is a frontend-only local access gate for personal studio convenience — it is{' '}
            <span className="font-medium text-stone-900">
              not cryptographic or server-side authentication
            </span>
            .
          </p>
          <p className="mt-1.5 text-amber-900">
            Default ID:{' '}
            <code className="rounded bg-white px-1.5 py-0.5 font-semibold text-stone-900">
              {expectedUsername}
            </code>{' '}
            • Password:{' '}
            <code className="rounded bg-white px-1.5 py-0.5 font-semibold text-stone-900">
              {expectedPassword}
            </code>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
