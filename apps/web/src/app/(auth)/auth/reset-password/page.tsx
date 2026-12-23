'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const fieldClass =
  'w-full h-12 min-h-[44px] font-body text-sm text-[hsl(var(--av-ink-text))] border border-[hsl(var(--av-stone))] rounded-2xl px-4 bg-[hsl(var(--av-parchment))] placeholder:text-[hsl(var(--av-mute))] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--av-gold))]'

const labelClass = 'block font-body text-sm text-[hsl(var(--av-ink-text))] mb-1.5'

const primaryBtn =
  'w-full inline-flex h-12 min-h-[44px] items-center justify-center rounded-full bg-[hsl(var(--av-gold))] text-[hsl(var(--av-ink))] font-body text-base font-medium transition-transform duration-[var(--duration-micro)] active:scale-[0.97] disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--av-night))]'

export default function RequestResetPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [timer, setTimer] = useState(0)

  useEffect(() => {
    if (timer <= 0) return
    const interval = setInterval(() => setTimer((prev) => prev - 1), 1000)
    return () => clearInterval(interval)
  }, [timer])

  async function handleRequestCode(e?: React.FormEvent) {
    if (e) e.preventDefault()
    setLoading(true)
    setError('')
    setInfo('')

    try {
      const res = await fetch('/api/auth/reset-password/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.toLowerCase().trim() }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to send verification code')
      }

      setSent(true)
      setTimer(60)
      setInfo(`If an account exists for ${email.toLowerCase().trim()}, a 6-digit code was sent.`)
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleConfirmReset(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setInfo('')

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/auth/reset-password/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.toLowerCase().trim(),
          otpCode: otpCode.trim(),
          password,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to reset password')
      }

      setSuccess(true)
      setTimeout(() => {
        router.push('/auth/login')
      }, 2500)
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="text-center space-y-4">
        <h1 className="font-serif text-2xl text-[hsl(var(--av-night))] text-balance">
          Password updated
        </h1>
        <p className="font-body text-sm text-[hsl(var(--av-mute))] leading-relaxed">
          Your password has been updated. Redirecting you to sign in…
        </p>
        <Link
          href="/auth/login"
          className="inline-flex h-11 min-h-[44px] items-center font-body text-sm text-[hsl(var(--av-night))] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--av-gold))] rounded-sm"
        >
          Go to sign in
        </Link>
      </div>
    )
  }

  if (sent) {
    return (
      <>
        <h1 className="font-serif text-2xl text-[hsl(var(--av-night))] mb-2 text-balance">
          Enter code & new password
        </h1>
        <p className="font-body text-sm text-[hsl(var(--av-mute))] mb-6 leading-relaxed">
          Enter the 6-digit verification code sent to{' '}
          <span className="text-[hsl(var(--av-ink-text))]">{email}</span>.
        </p>

        {error && (
          <p
            role="alert"
            className="font-body text-sm text-[hsl(var(--av-rose))] border border-[hsl(var(--av-rose)/0.35)] rounded-2xl px-4 py-3 mb-5"
          >
            {error}
          </p>
        )}

        {info && (
          <p
            role="status"
            className="font-body text-sm text-[hsl(var(--av-sage))] border border-[hsl(var(--av-sage)/0.35)] rounded-2xl px-4 py-3 mb-5"
          >
            {info}
          </p>
        )}

        <form onSubmit={handleConfirmReset} className="space-y-5">
          <div>
            <label className={labelClass} htmlFor="otpCode">
              6-digit verification code
            </label>
            <input
              id="otpCode"
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              required
              autoComplete="one-time-code"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className={`${fieldClass} text-center tracking-[0.35em] font-medium`}
              placeholder="000000"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="password">
              New password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={fieldClass}
              placeholder="Min. 8 characters"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="confirmPassword">
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={fieldClass}
              placeholder="••••••••"
            />
          </div>
          <button type="submit" disabled={loading || otpCode.length !== 6} className={primaryBtn}>
            {loading ? 'Updating password…' : 'Verify & Reset Password'}
          </button>
        </form>

        <div className="flex items-center justify-between mt-6 font-body text-sm">
          <button
            type="button"
            onClick={() => handleRequestCode()}
            disabled={loading || timer > 0}
            className="text-[hsl(var(--av-night))] underline underline-offset-4 disabled:opacity-50"
          >
            {timer > 0 ? `Resend code (${timer}s)` : 'Resend code'}
          </button>
          <Link
            href="/auth/login"
            className="text-[hsl(var(--av-mute))] hover:text-[hsl(var(--av-night))] underline underline-offset-4"
          >
            Back to sign in
          </Link>
        </div>
      </>
    )
  }

  return (
    <>
      <h1 className="font-serif text-2xl text-[hsl(var(--av-night))] mb-2 text-balance">
        Reset password
      </h1>
      <p className="font-body text-sm text-[hsl(var(--av-mute))] mb-8 leading-relaxed max-w-[45ch]">
        Enter your email and we will send a 6-digit verification code to choose a new password.
      </p>

      {error && (
        <p
          role="alert"
          className="font-body text-sm text-[hsl(var(--av-rose))] border border-[hsl(var(--av-rose)/0.35)] rounded-2xl px-4 py-3 mb-5"
        >
          {error}
        </p>
      )}

      <form onSubmit={handleRequestCode} className="space-y-5">
        <div>
          <label className={labelClass} htmlFor="email">
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldClass}
            placeholder="you@example.com"
          />
        </div>
        <button type="submit" disabled={loading} className={primaryBtn}>
          {loading ? 'Sending code…' : 'Send verification code'}
        </button>
      </form>

      <p className="text-center mt-8">
        <Link
          href="/auth/login"
          className="inline-flex h-11 min-h-[44px] items-center font-body text-sm text-[hsl(var(--av-mute))] hover:text-[hsl(var(--av-night))] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--av-gold))] rounded-sm"
        >
          Back to sign in
        </Link>
      </p>
    </>
  )
}
