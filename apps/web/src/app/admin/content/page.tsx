'use client'

import { useEffect, useState } from 'react'

interface PageSection {
  id: string
  pageId: string
  sectionKey: string
  heading: string | null
  subheading: string | null
  bodyText: string | null
  ctaLabel: string | null
  ctaHref: string | null
  imageUrl: string | null
  videoUrl: string | null
}

interface SitePage {
  id: string
  slug: string
  title: string
  seoTitle: string | null
  seoDescription: string | null
  sections: PageSection[]
}

interface SiteFact {
  id: string
  factKey: string
  label: string
  value: string
  unit: string | null
  description: string | null
  category: string
}

interface MediaAsset {
  id: string
  key: string
  title: string
  type: string
  url: string
  altText: string | null
  folder: string
}

export default function AdminContentCmsPage() {
  const [pages, setPages] = useState<SitePage[]>([])
  const [facts, setFacts] = useState<SiteFact[]>([])
  const [media, setMedia] = useState<MediaAsset[]>([])
  const [selectedSlug, setSelectedSlug] = useState<string>('home')
  const [status, setStatus] = useState<string>('')
  const [loading, setLoading] = useState(true)

  async function loadAll() {
    setLoading(true)
    const res = await fetch('/api/admin/content')
    if (res.ok) {
      const data = await res.json()
      setPages(data.pages || [])
      setFacts(data.facts || [])
      setMedia(data.media || [])
      if (data.pages?.length && !data.pages.some((p: SitePage) => p.slug === selectedSlug)) {
        setSelectedSlug(data.pages[0].slug)
      }
    }
    setLoading(false)
  }

  useEffect(() => {
    loadAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function saveItem(payload: Record<string, unknown>) {
    setStatus('Saving...')
    const res = await fetch('/api/admin/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      setStatus('Saved to MySQL')
      await loadAll()
    } else {
      setStatus('Save failed')
    }
  }

  const activePage = pages.find((p) => p.slug === selectedSlug)

  if (loading) {
    return <div className="p-8 text-sm text-neutral-500">Loading CMS content...</div>
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Page, Fact &amp; Media CMS</h1>
          <p className="text-sm text-neutral-500">
            Edit page copy, images, videos, and site-wide facts stored in MySQL.
          </p>
        </div>
        {status && <span className="text-xs px-3 py-1 rounded bg-neutral-100">{status}</span>}
      </div>

      {/* Page Tabs */}
      <div className="flex gap-2 flex-wrap">
        {pages.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedSlug(p.slug)}
            className={`px-3 py-1.5 rounded text-sm border ${
              p.slug === selectedSlug ? 'bg-black text-white border-black' : 'bg-white text-neutral-700'
            }`}
          >
            /{p.slug}
          </button>
        ))}
      </div>

      {/* Page Sections */}
      {activePage && (
        <div className="space-y-4">
          <h2 className="text-lg font-medium">Sections for /{activePage.slug}</h2>
          {activePage.sections.map((sec) => (
            <SectionEditor key={sec.id} section={sec} onSave={(s) => saveItem({ kind: 'section', ...s })} />
          ))}
        </div>
      )}

      {/* Site Facts */}
      <div className="space-y-3">
        <h2 className="text-lg font-medium">Site Facts &amp; Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {facts.map((fact) => (
            <FactEditor key={fact.id} fact={fact} onSave={(f) => saveItem({ kind: 'fact', ...f })} />
          ))}
        </div>
      </div>

      {/* Media Assets */}
      <div className="space-y-3">
        <h2 className="text-lg font-medium">Media Library ({media.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {media.map((m) => (
            <div key={m.id} className="border rounded p-3 text-sm space-y-1">
              <div className="font-medium">{m.title}</div>
              <div className="text-xs text-neutral-500">{m.type} · {m.key}</div>
              <div className="text-xs truncate text-blue-600">{m.url}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function SectionEditor({
  section,
  onSave,
}: {
  section: PageSection
  onSave: (s: PageSection) => void
}) {
  const [form, setForm] = useState(section)

  return (
    <div className="border rounded-lg p-4 space-y-3 bg-white">
      <div className="text-xs font-mono text-neutral-500">sectionKey: {section.sectionKey}</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input
          className="border rounded px-3 py-1.5 text-sm"
          placeholder="Heading"
          value={form.heading ?? ''}
          onChange={(e) => setForm({ ...form, heading: e.target.value })}
        />
        <input
          className="border rounded px-3 py-1.5 text-sm"
          placeholder="Subheading"
          value={form.subheading ?? ''}
          onChange={(e) => setForm({ ...form, subheading: e.target.value })}
        />
        <input
          className="border rounded px-3 py-1.5 text-sm"
          placeholder="Image URL"
          value={form.imageUrl ?? ''}
          onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
        />
        <input
          className="border rounded px-3 py-1.5 text-sm"
          placeholder="Video URL"
          value={form.videoUrl ?? ''}
          onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
        />
      </div>
      <textarea
        className="w-full border rounded px-3 py-2 text-sm"
        rows={3}
        placeholder="Body text"
        value={form.bodyText ?? ''}
        onChange={(e) => setForm({ ...form, bodyText: e.target.value })}
      />
      <button
        onClick={() => onSave(form)}
        className="px-4 py-1.5 bg-black text-white text-sm rounded"
      >
        Save Section
      </button>
    </div>
  )
}

function FactEditor({
  fact,
  onSave,
}: {
  fact: SiteFact
  onSave: (f: SiteFact) => void
}) {
  const [form, setForm] = useState(fact)
  return (
    <div className="border rounded-lg p-3 space-y-2 bg-white text-sm">
      <div className="text-xs font-mono text-neutral-500">{fact.factKey}</div>
      <div className="flex gap-2">
        <input
          className="border rounded px-2 py-1 flex-1"
          value={form.label}
          onChange={(e) => setForm({ ...form, label: e.target.value })}
        />
        <input
          className="border rounded px-2 py-1 w-24"
          value={form.value}
          onChange={(e) => setForm({ ...form, value: e.target.value })}
        />
      </div>
      <button
        onClick={() => onSave(form)}
        className="px-3 py-1 bg-black text-white text-xs rounded"
      >
        Save Fact
      </button>
    </div>
  )
}
