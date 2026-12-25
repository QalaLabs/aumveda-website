'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export interface LeadDraftData {
  name?: string
  email?: string
  phone?: string
  goal?: string
  concerns?: string[]
  message?: string
  result?: string
  metadata?: Record<string, unknown>
}

interface UseLeadDraftOptions {
  enabled?: boolean
  tool: string
  source: string
  data: LeadDraftData
  debounceMs?: number
}

function createDraftId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `draft_${crypto.randomUUID()}`
  }
  return `draft_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

function hasMeaningfulInput(data: LeadDraftData): boolean {
  return Boolean(
    data.name?.trim() ||
      data.email?.trim() ||
      data.phone?.trim() ||
      data.message?.trim()
  )
}

/**
 * Automatically persists partial / unsubmitted lead form data to `/api/leads/draft`
 * on debounced input changes and on page hide / tab close (`sendBeacon` / `keepalive`).
 */
export function useLeadDraft({
  enabled = true,
  tool,
  source,
  data,
  debounceMs = 1200,
}: UseLeadDraftOptions) {
  const [draftId, setDraftId] = useState<string>('')
  const latestDataRef = useRef<LeadDraftData>(data)
  const lastSavedSignatureRef = useRef<string>('')
  const submittedRef = useRef<boolean>(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const storageKeyRef = useRef<string>('')

  latestDataRef.current = data

  useEffect(() => {
    if (typeof window === 'undefined') return
    const key = `aumveda_lead_draft:${source}:${tool}:${window.location.pathname}`
    storageKeyRef.current = key
    try {
      let existing = window.sessionStorage.getItem(key)
      if (!existing) {
        existing = createDraftId()
        window.sessionStorage.setItem(key, existing)
      }
      setDraftId(existing)
    } catch {
      setDraftId((prev) => prev || createDraftId())
    }
  }, [source, tool])

  const buildPayload = useCallback(
    (currentDraftId: string, d: LeadDraftData) => ({
      draftId: currentDraftId,
      name: d.name ?? '',
      email: d.email ?? '',
      phone: d.phone ?? '',
      goal: d.goal ?? '',
      concerns: d.concerns ?? [],
      message: d.message ?? '',
      tool,
      result: d.result ?? '',
      source,
      page: typeof window !== 'undefined' ? window.location.href : '',
      ...(d.metadata ? { metadata: d.metadata } : {}),
    }),
    [source, tool]
  )

  const sendDraft = useCallback(
    (useBeacon = false) => {
      if (!enabled || submittedRef.current || !draftId) return
      const current = latestDataRef.current
      if (!hasMeaningfulInput(current)) return

      const payload = buildPayload(draftId, current)
      const signature = JSON.stringify(payload)
      if (signature === lastSavedSignatureRef.current) return
      lastSavedSignatureRef.current = signature

      if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([signature], { type: 'application/json' })
        const queued = navigator.sendBeacon('/api/leads/draft', blob)
        if (queued) return
      }

      fetch('/api/leads/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: signature,
        keepalive: useBeacon,
      }).catch(() => {
        // Reset signature on network failure so next change retries
        if (lastSavedSignatureRef.current === signature) {
          lastSavedSignatureRef.current = ''
        }
      })
    },
    [buildPayload, draftId, enabled]
  )

  // Debounced autosave while typing
  useEffect(() => {
    if (!enabled || submittedRef.current || !draftId) return
    if (!hasMeaningfulInput(data)) return

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      sendDraft(false)
    }, debounceMs)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [data, debounceMs, draftId, enabled, sendDraft])

  // Flush on tab hide / page unload so unsubmitted forms are captured
  useEffect(() => {
    if (typeof window === 'undefined' || !enabled) return

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        sendDraft(true)
      }
    }
    const handlePageHide = () => {
      sendDraft(true)
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('pagehide', handlePageHide)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('pagehide', handlePageHide)
    }
  }, [enabled, sendDraft])

  const clearDraft = useCallback(() => {
    submittedRef.current = true
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    if (typeof window !== 'undefined' && storageKeyRef.current) {
      try {
        window.sessionStorage.removeItem(storageKeyRef.current)
      } catch {
        // ignore storage errors
      }
    }
  }, [])

  return { draftId, flushDraft: () => sendDraft(false), clearDraft }
}
