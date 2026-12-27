'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Stethoscope, CheckCircle2 } from 'lucide-react'

const fieldClass =
  'w-full h-12 min-h-[44px] font-body text-sm text-[hsl(var(--av-ink-text))] border border-[hsl(var(--av-stone))] rounded-2xl px-4 bg-[hsl(var(--av-parchment))] placeholder:text-[hsl(var(--av-mute))] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--av-gold))]'

const textareaClass =
  'w-full font-body text-sm text-[hsl(var(--av-ink-text))] border border-[hsl(var(--av-stone))] rounded-2xl p-4 bg-[hsl(var(--av-parchment))] placeholder:text-[hsl(var(--av-mute))] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--av-gold))]'

const labelClass = 'block font-body text-sm text-[hsl(var(--av-ink-text))] mb-1.5'

const primaryBtn =
  'w-full inline-flex h-12 min-h-[44px] items-center justify-center rounded-full bg-[hsl(var(--av-gold))] text-[hsl(var(--av-ink))] font-body text-base font-medium transition-transform duration-[var(--duration-micro)] active:scale-[0.97] disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--av-night))]'

export default function CoachRegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [title, setTitle] = useState('')
  const [specialtiesText, setSpecialtiesText] = useState('')
  const [languagesText, setLanguagesText] = useState('English')
  const [experienceYears, setExperienceYears] = useState('3')
  const [bio, setBio] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const specialties = specialtiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const languages = languagesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    if (specialties.length === 0) {
      setError('Please enter at least one specialty (comma-separated).')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/coach-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          title,
          specialties,
          languages: languages.length > 0 ? languages : ['English'],
          experienceYears: Number(experienceYears) || 0,
          bio,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit coach registration.')
      }

      setSubmitted(true)
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="text-center space-y-4 py-4">
        <CheckCircle2 className="w-12 h-12 text-[hsl(var(--av-sage))] mx-auto" />
        <h1 className="font-serif text-2xl text-[hsl(var(--av-night))] text-balance">
          Application submitted
        </h1>
        <p className="font-body text-sm text-[hsl(var(--av-mute))] leading-relaxed">
          Thank you, <span className="text-[hsl(var(--av-ink-text))] font-medium">{name}</span>. Your
          coach registration for <span className="text-[hsl(var(--av-ink-text))] font-medium">{email}</span>{' '}
          is pending admin approval. Once approved, you can sign in to the Coach Workspace.
        </p>
        <div className="pt-2">
          <Link
            href="/auth/login?portal=coach"
            className="inline-flex h-11 items-center justify-center rounded-full bg-[hsl(var(--av-night))] px-6 font-body text-sm font-medium text-[hsl(var(--av-gold-soft))] transition hover:opacity-90"
          >
            Back to Coach Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide uppercase bg-[hsl(var(--av-gold)/0.15)] text-[hsl(var(--av-night))] border border-[hsl(var(--av-gold)/0.3)] mb-2">
          <Stethoscope className="w-3 h-3 text-[hsl(var(--av-gold))]" />
          Practitioner & Coach Application
        </span>
        <h1 className="font-serif text-2xl text-[hsl(var(--av-night))] text-balance">
          Register as a Coach
        </h1>
        <p className="font-body text-xs text-[hsl(var(--av-mute))] mt-1 leading-relaxed">
          Anyone can apply below. Only admin-approved coach emails can sign into the Coach Workspace.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="font-body text-sm text-[hsl(var(--av-rose))] border border-[hsl(var(--av-rose)/0.35)] rounded-2xl px-4 py-3 mb-5"
        >
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass} htmlFor="coach-name">
            Full name
          </label>
          <input
            id="coach-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={fieldClass}
            placeholder="Dr. Kabir Veda"
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="coach-email">
            Email address
          </label>
          <input
            id="coach-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldClass}
            placeholder="coach@example.com"
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="coach-password">
            Password (min. 8 characters)
          </label>
          <input
            id="coach-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={fieldClass}
            placeholder="••••••••"
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="coach-title">
            Professional title
          </label>
          <input
            id="coach-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={fieldClass}
            placeholder="Vedic Astrologer & Somatic Healer"
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="coach-specialties">
            Specialties (comma-separated)
          </label>
          <input
            id="coach-specialties"
            type="text"
            required
            value={specialtiesText}
            onChange={(e) => setSpecialtiesText(e.target.value)}
            className={fieldClass}
            placeholder="Vedic Astrology, Somatic Experiencing, Sound Healing"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass} htmlFor="coach-languages">
              Languages
            </label>
            <input
              id="coach-languages"
              type="text"
              value={languagesText}
              onChange={(e) => setLanguagesText(e.target.value)}
              className={fieldClass}
              placeholder="English, Hindi"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="coach-experience">
              Years of experience
            </label>
            <input
              id="coach-experience"
              type="number"
              min={0}
              max={80}
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              className={fieldClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="coach-bio">
            Background &amp; practice bio
          </label>
          <textarea
            id="coach-bio"
            required
            minLength={20}
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className={textareaClass}
            placeholder="Share your training, certifications, and healing approach..."
          />
        </div>

        <button type="submit" disabled={loading} className={primaryBtn}>
          {loading ? 'Submitting application…' : 'Submit Coach Registration'}
        </button>
      </form>

      <p className="text-center font-body text-sm text-[hsl(var(--av-mute))] mt-6">
        Already an approved coach?{' '}
        <Link
          href="/auth/login?portal=coach"
          className="text-[hsl(var(--av-night))] underline underline-offset-4 decoration-[hsl(var(--av-stone))] hover:decoration-[hsl(var(--av-gold))] rounded-sm font-medium"
        >
          Coach Sign In
        </Link>
      </p>
    </>
  )
}
