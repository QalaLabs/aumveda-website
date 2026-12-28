'use client'

import { useEffect, useRef, useState } from 'react'
import { callGtag, pushDataLayer, trackMetaLead, trackMetaViewContent } from '@/lib/tracking/meta-pixel'
import { useLeadDraft } from '@/hooks/useLeadDraft'
import { CONTACT_PHONE } from '@/lib/contact'
import { RetreatDaysSection } from './sections/RetreatDaysSection'
import { RetreatPricingAndAskSection } from './sections/RetreatPricingAndAskSection'

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_RETREAT_WHATSAPP || CONTACT_PHONE
const WEBHOOK_URL = process.env.NEXT_PUBLIC_RETREAT_WEBHOOK || '/api/retreat-enquiry'

const STORY_WORDS = [
  'You',
  'understand',
  'everyone',
  'around',
  'you.',
  'How',
  'well',
  'do',
  'you',
  'understand',
  'yourself?',
]

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export default function RetreatClient() {
  const [name, setName] = useState('')
  const [who, setWho] = useState('')
  const [dates, setDates] = useState('')
  const [ready, setReady] = useState('')
  const [errMsg, setErrMsg] = useState('')
  const [badFields, setBadFields] = useState<Record<string, boolean>>({})
  const [daysLeft, setDaysLeft] = useState<number | null>(null)
  const [activeWords, setActiveWords] = useState<number>(STORY_WORDS.length)
  const [dockHidden, setDockHidden] = useState(false)

  const rootRef = useRef<HTMLDivElement>(null)
  const storyRef = useRef<HTMLElement>(null)
  const askRef = useRef<HTMLElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const placesRef = useRef<HTMLDivElement>(null)
  const reelsRef = useRef<HTMLDivElement>(null)
  const nameBoxRef = useRef<HTMLDivElement>(null)
  const datesBoxRef = useRef<HTMLFieldSetElement>(null)
  const readyBoxRef = useRef<HTMLFieldSetElement>(null)
  const enquiryIdRef = useRef<string>(newId())

  const { draftId, clearDraft } = useLeadDraft({
    enabled: true,
    tool: 'retreat_enquiry',
    source: 'retreat_page',
    data: {
      name,
      goal: [who, dates, ready].filter(Boolean).join(' | '),
      result: 'mussoorie-2027-01',
      metadata: {
        retreat: 'mussoorie-2027-01',
        party: who || 'not_specified',
        room: 'twin_sharing',
        dates_ok: dates,
        ready_to_book: ready,
      },
    },
  })

  useEffect(() => {
    trackMetaViewContent({
      contentId: 'mussoorie-2027-01',
      contentName: 'Zindagi Achhi Hai — Mussoorie Retreat 2027',
      contentType: 'product',
      category: 'retreat',
      value: 41999,
      currency: 'INR',
    })

    const left = Math.ceil((new Date(2027, 0, 23).getTime() - Date.now()) / 864e5)
    if (left > 1) setDaysLeft(left)
  }, [])

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let tick = 0

    const draw = () => {
      tick = 0
      const vh = window.innerHeight
      const story = storyRef.current
      if (story) {
        const r = story.getBoundingClientRect()
        const pin = story.querySelector('.pin') as HTMLElement | null
        const pinH = pin ? pin.offsetHeight : vh
        const p = Math.max(0, Math.min(1, (-r.top / Math.max(1, r.height - pinH)) * 1.25))
        const n = still.matches
          ? STORY_WORDS.length
          : Math.max(r.top < vh * 0.5 ? 2 : 0, Math.round(p * STORY_WORDS.length))
        setActiveWords(n)
      }

      const hero = heroRef.current
      if (hero && !still.matches) {
        const ph = hero.querySelector('img')
        const top = hero.getBoundingClientRect().top
        if (ph && top > -hero.offsetHeight) {
          ph.style.translate = `0 ${Math.max(0, -top * 0.3).toFixed(0)}px`
        }
      }

      if (rootRef.current) {
        const shots = rootRef.current.querySelectorAll<HTMLImageElement>('.full .ph:not(.zoom)')
        shots.forEach((im) => {
          const full = im.closest('.full')
          if (!full) return
          const t = full.getBoundingClientRect().top
          im.style.scale = still.matches ? '' : (1 + 0.16 * Math.max(0, Math.min(1, t / vh))).toFixed(3)
        })
      }

      if (askRef.current) {
        setDockHidden(askRef.current.getBoundingClientRect().top < vh * 0.75)
      }
    }

    const later = () => {
      if (!tick) tick = requestAnimationFrame(draw)
    }

    document.addEventListener('scroll', later, { capture: true, passive: true })
    window.addEventListener('resize', later)
    still.addEventListener('change', later)
    draw()

    return () => {
      if (tick) cancelAnimationFrame(tick)
      document.removeEventListener('scroll', later, { capture: true })
      window.removeEventListener('resize', later)
      still.removeEventListener('change', later)
    }
  }, [])

  function slide(rail: HTMLDivElement | null, dir: number) {
    if (!rail || !rail.firstElementChild) return
    const card = rail.firstElementChild as HTMLElement
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    rail.scrollBy({
      left: dir * (card.offsetWidth + 14),
      behavior: still ? 'auto' : 'smooth',
    })
  }

  function handleVideoPlay(e: React.SyntheticEvent<HTMLVideoElement>) {
    const current = e.currentTarget
    if (!reelsRef.current) return
    reelsRef.current.querySelectorAll('video').forEach((v) => {
      if (v !== current) v.pause()
    })
  }

  function handleSendClick(e: React.MouseEvent<HTMLAnchorElement>) {
    const nextBad: Record<string, boolean> = {}
    let firstBadEl: HTMLElement | null = null
    let firstLabel = ''

    if (!name.trim()) {
      nextBad.name = true
      firstBadEl = nameBoxRef.current
      firstLabel = 'Full name'
    }
    if (!dates) {
      nextBad.dates = true
      if (!firstBadEl) {
        firstBadEl = datesBoxRef.current
        firstLabel = 'Can you be there 23 to 26 January?'
      }
    }
    if (!ready) {
      nextBad.ready = true
      if (!firstBadEl) {
        firstBadEl = readyBoxRef.current
        firstLabel = '₹41,999 early bird price, stay and meals included. Ready to book if it feels right?'
      }
    }

    setBadFields(nextBad)

    if (firstBadEl) {
      e.preventDefault()
      setErrMsg(`Please fill in: ${firstLabel}`)
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      firstBadEl.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' })
      const input = firstBadEl.querySelector<HTMLElement>('input, select, textarea')
      input?.focus({ preventScroll: true })
      return
    }

    setErrMsg('')

    const query = new URLSearchParams(window.location.search)
    const source: Record<string, string> = {}
    for (const k of [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_content',
      'utm_term',
      'utm_id',
      'fbclid',
      'gclid',
    ]) {
      const val = query.get(k)
      if (val) source[k] = val.slice(0, 300)
    }

    const meta = trackMetaLead({
      leadSource: 'retreat_page',
      tool: 'retreat_enquiry',
      goal: `${who || 'solo'}_${ready}`,
      result: 'mussoorie-2027-01',
      contentName: 'Zindagi Achhi Hai — Mussoorie Retreat 2027',
      contentCategory: 'retreat_enquiry',
      value: 41999,
      currency: 'INR',
      customEventName: 'RetreatEnquiry',
      metadata: {
        retreat: 'mussoorie-2027-01',
        party: who || 'Alone',
        dates_ok: dates,
        ready_to_book: ready,
      },
    })

    pushDataLayer('retreat_whatsapp_click', {
      event_id: meta.eventId,
      retreat: 'mussoorie-2027-01',
      placement: 'invite_form',
      value: 41999,
      currency: 'INR',
      party: who || 'Alone',
      dates_ok: dates,
      ready_to_book: ready,
    })

    callGtag('retreat_whatsapp_click', {
      event_id: meta.eventId,
      retreat: 'mussoorie-2027-01',
      placement: 'invite_form',
      value: 41999,
      currency: 'INR',
    })

    const body = {
      id: enquiryIdRef.current,
      retreat: 'mussoorie-2027-01',
      name: name.trim(),
      whatsapp: 'whatsapp_invite',
      party: who || 'Alone',
      room: 'twin_sharing',
      dates_ok: dates,
      ready_to_book: ready,
      whatsapp_consent: true,
      source,
      page: window.location.origin + window.location.pathname,
      sent_at: new Date().toISOString(),
      draftId,
      eventId: meta.eventId,
      customEventId: meta.customEventId,
      fbp: meta.fbp,
      fbc: meta.fbc,
    }

    const payloadJson = JSON.stringify(body)

    fetch('/api/retreat-enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payloadJson,
      keepalive: true,
    })
      .then((res) => {
        if (res.ok) clearDraft()
      })
      .catch(() => {})

    if (WEBHOOK_URL && WEBHOOK_URL !== '/api/retreat-enquiry') {
      fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payloadJson,
        keepalive: true,
      }).catch(() => {})
    }
    enquiryIdRef.current = newId()
  }

  function handlePriceWhatsAppClick() {
    const meta = trackMetaLead({
      leadSource: 'retreat_page',
      tool: 'retreat_price_whatsapp',
      goal: 'price_card_whatsapp',
      result: 'mussoorie-2027-01',
      contentName: 'Zindagi Achhi Hai — Mussoorie Retreat 2027',
      contentCategory: 'retreat_enquiry',
      value: 41999,
      currency: 'INR',
      customEventName: 'RetreatPriceWhatsApp',
    })

    pushDataLayer('retreat_whatsapp_click', {
      event_id: meta.eventId,
      retreat: 'mussoorie-2027-01',
      placement: 'price_card',
      value: 41999,
      currency: 'INR',
    })

    callGtag('retreat_whatsapp_click', {
      event_id: meta.eventId,
      retreat: 'mussoorie-2027-01',
      placement: 'price_card',
      value: 41999,
      currency: 'INR',
    })
  }

  function handleCtaClick(placement: string) {
    pushDataLayer('retreat_cta_click', {
      retreat: 'mussoorie-2027-01',
      placement,
      value: 41999,
      currency: 'INR',
    })
    callGtag('retreat_cta_click', {
      retreat: 'mussoorie-2027-01',
      placement,
      value: 41999,
      currency: 'INR',
    })
  }

  let waMsg =
    "Hi! I'd like to request an invite, with the venue details and the early bird price, for Zindagi Achhi Hai, Mussoorie, 23 to 26 January."
  if (name.trim()) waMsg += `\nFull name: ${name.trim()}`
  if (who) waMsg += `\nWho is coming?: ${who}`
  if (dates) waMsg += `\nCan you be there 23 to 26 January?: ${dates}`
  if (ready) waMsg += `\nReady to book at \u20b941,999: ${ready}`
  const sendHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}`

  const priceWaHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hi! I'd like to claim the early bird price for Zindagi Achhi Hai in Mussoorie, 23 to 26 January (₹41,999 instead of ₹43,999)."
  )}`

  return (
    <div id="page" className="retreat-v2" ref={rootRef}>
      <header className="full" ref={heroRef} style={{ background: '#1E463B' }}>
        <picture>
          <source media="(max-width: 700px)" srcSet="/retreat/mussoorie/assets/image-3367fec134.jpg" />
          <img
            className="ph zoom"
            src="/retreat/mussoorie/assets/image-9c54479f18.jpg"
            alt="Misty ridges at Mussoorie"
            loading="eager"
          />
        </picture>
        <div className="shade" />
        <div className="mist" aria-hidden="true" style={{ top: '24%' }} />

        <div
          className="wrap"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '18px' }}
        >
          <span className="lockup onphoto" style={{ lineHeight: 0 }}>
            <img
              src="/retreat/mussoorie/assets/image-a10d9db9ba.png"
              alt="Mind DetoxX Wellness"
              style={{ height: 'clamp(76px, 12svh, 112px)', width: 'auto' }}
            />
            <span className="rule" aria-hidden="true" />
            <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', color: '#10201C' }}>
              <img
                src="/retreat/mussoorie/assets/image-e7066b3f40.png"
                alt=""
                style={{ height: 'clamp(48px, 7svh, 64px)', width: 'auto' }}
              />
              <b style={{ fontSize: '13px', lineHeight: 1, letterSpacing: '0.06em' }}>AUMVEDA</b>
            </span>
            <span className="incollab">In Collaboration</span>
          </span>

          <a
            className="btn"
            href="#ask"
            onClick={() => handleCtaClick('header')}
            style={{
              minHeight: '44px',
              padding: '8px 14px',
              whiteSpace: 'nowrap',
              fontSize: '16px',
              border: '2px solid #FFFFFF',
              color: '#FFFFFF',
            }}
          >
            Request an invite
          </a>
        </div>

        <div className="bot">
          <div className="wrap rise">
            <h1 className="title" style={{ fontSize: 'clamp(60px, min(18vw, 12.5svh), 156px)' }}>
              Zindagi
              <br />
              Achhi Hai<span lang="hi">ज़िंदगी अच्छी है</span>
            </h1>
            <p style={{ fontSize: 'clamp(20px, 5.4vw, 30px)', lineHeight: 1.3, marginTop: '14px', maxWidth: '22em' }}>
              Four days away from the ordinary. A little self-discovery, a little adventure, new friendships and a whole
              lot of living.
            </p>
            <p style={{ marginTop: '8px', color: '#FFC14D', fontWeight: 700 }}>
              23 to 26 January 2027{' '}
              {daysLeft !== null && <span className="count">{`\u00b7 ${daysLeft} days to go`}</span>}
            </p>
            <p className="hinv" style={{ marginTop: '6px' }}>
              <b>Invite-only.</b> Venue shared with selected guests.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', marginTop: '18px' }}>
              <span className="off-badge">EARLY BIRD PRICE</span>
              <a className="btn go" href="#price">
                <s className="was">₹43,999</s>&nbsp; ₹41,999
              </a>
              <a
                href="#why"
                style={{
                  minHeight: '44px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  color: '#FFFFFF',
                  textDecoration: 'none',
                  gap: '8px',
                }}
              >
                Scroll in <span className="cue" aria-hidden="true">&#8595;</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      <section id="why" ref={storyRef} className="story" aria-label="Why this retreat" style={{ height: '1300px' }}>
        <div className="pin full">
          <picture>
            <source media="(max-width: 700px)" srcSet="/retreat/mussoorie/assets/image-f8afca5f55.jpg" />
            <img
              className="ph"
              src="/retreat/mussoorie/assets/image-dad33ba270.jpg"
              alt="Sunlight through a pine and deodar forest"
              loading="lazy"
            />
          </picture>
          <div className="shade" style={{ background: 'rgba(7,17,14,.58)' }} />
          <div className="wrap" style={{ width: '100%' }}>
            <h2 className="d" style={{ fontSize: 'clamp(40px, 10.5vw, 92px)', maxWidth: '12em' }}>
              {STORY_WORDS.map((word, idx) => (
                <span key={idx}>
                  <span className={`w${idx >= activeWords ? ' off' : ''}`}>{word}</span>
                  {idx < STORY_WORDS.length - 1 ? ' ' : ''}
                </span>
              ))}
            </h2>
          </div>
        </div>
      </section>

      <section style={{ position: 'relative', background: '#F2F5EF', color: '#10201C', padding: '64px 0' }}>
        <div
          className="wrap"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(380px, 100%), 1fr))',
            gap: '32px 72px',
          }}
        >
          <div>
            <h2 className="d" style={{ fontSize: 'clamp(32px, 8vw, 50px)', lineHeight: 1.1 }}>
              Life doesn’t need to be perfect for you to experience it fully.
            </h2>
            <p style={{ fontSize: 'clamp(20px, 5vw, 24px)', lineHeight: 1.5, marginTop: '18px' }}>
              Step away from the routines, noise and expectations of everyday life. Make space to understand yourself
              better, reconnect with your mind and body, meet strangers who might just become friends, try new things,
              laugh a little louder and live a little more.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '22px 18px',
              alignContent: 'start',
            }}
          >
            <p>
              <span className="d" style={{ display: 'block', fontSize: '46px', color: '#B8285F' }}>
                3
              </span>
              nights, 4 days
            </p>
            <p>
              <span className="d" style={{ display: 'block', fontSize: '46px', color: '#B8285F' }}>
                30
              </span>
              people at most
            </p>
            <p>
              <span className="d" style={{ display: 'block', fontSize: '46px', color: '#B8285F' }}>
                1
              </span>
              day of leave, as 26 January is a holiday
            </p>
            <p>
              <span className="d" style={{ display: 'block', fontSize: '46px', color: '#B8285F' }}>
                21
              </span>
              days of practice afterwards
            </p>
          </div>
        </div>
        <div className="wrap" style={{ marginTop: '44px' }}>
          <p className="d" style={{ fontSize: 'clamp(28px, 7vw, 44px)', lineHeight: 1.2, color: '#B8285F' }}>
            Four days to pause, explore, connect, dance and celebrate life.
          </p>
        </div>
      </section>

      <RetreatDaysSection />

      <section style={{ position: 'relative', zIndex: 6, background: '#0C1B17', padding: '64px 0 44px' }}>
        <div
          className="wrap"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'end',
            gap: '16px',
            marginBottom: '22px',
          }}
        >
          <div>
            <h2 className="d" style={{ fontSize: 'clamp(34px,8vw,64px)' }}>
              Where you&apos;ll wake up
            </h2>
            <p style={{ marginTop: '8px', color: '#C9D8D0' }}>
              Mussoorie, Uttarakhand. Swipe to look around. The exact venue is shared with selected guests.
            </p>
          </div>
          <div className="arrows">
            <button type="button" onClick={() => slide(placesRef.current, -1)} aria-label="Previous">
              &#8592;
            </button>
            <button type="button" onClick={() => slide(placesRef.current, 1)} aria-label="Next">
              &#8594;
            </button>
          </div>
        </div>
        <div id="places" ref={placesRef} className="swipe">
          <figure className="card" style={{ margin: 0 }}>
            <div className="shot">
              <img className="ph" src="/retreat/mussoorie/assets/image-8d108460f2.jpg" alt="Mussoorie town on the ridge at dusk" loading="lazy" />
              <div className="shade" />
              <figcaption style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px' }}>
                <p className="d" style={{ fontSize: '30px' }}>
                  The town
                </p>
                <p style={{ fontSize: '17px', lineHeight: 1.4, marginTop: '4px' }}>
                  Rooftops, lights coming on, hills behind.
                </p>
              </figcaption>
            </div>
          </figure>
          <figure className="card" style={{ margin: 0 }}>
            <div className="shot">
              <img
                className="ph"
                src="/retreat/mussoorie/assets/image-8c0866ea34.jpg"
                alt="Evening light on the horizon from Mall Road, Mussoorie"
                loading="lazy"
              />
              <div className="shade" />
              <figcaption style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px' }}>
                <p className="d" style={{ fontSize: '30px' }}>
                  Dusk
                </p>
                <p style={{ fontSize: '17px', lineHeight: 1.4, marginTop: '4px' }}>
                  On clear winter evenings, look for the winterline, a second orange horizon.
                </p>
              </figcaption>
            </div>
          </figure>
          <figure className="card" style={{ margin: 0 }}>
            <div className="shot">
              <img
                className="ph"
                src="/retreat/mussoorie/assets/image-05017d96c7.jpg"
                alt="A railed path through autumn trees in Mussoorie"
                loading="lazy"
              />
              <div className="shade" />
              <figcaption style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px' }}>
                <p className="d" style={{ fontSize: '30px' }}>
                  Long walks
                </p>
                <p style={{ fontSize: '17px', lineHeight: 1.4, marginTop: '4px' }}>
                  Cold air, tall trees, no notifications.
                </p>
              </figcaption>
            </div>
          </figure>
          <figure className="card" style={{ margin: 0 }}>
            <div className="shot">
              <img
                className="ph"
                src="/retreat/mussoorie/assets/image-f237c02882.jpg"
                alt="Forested ridges seen from Mussoorie"
                loading="lazy"
              />
              <div className="shade" />
              <figcaption style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px' }}>
                <p className="d" style={{ fontSize: '30px' }}>
                  The ridges
                </p>
                <p style={{ fontSize: '17px', lineHeight: 1.4, marginTop: '4px' }}>
                  Days near 14&#176;C in January, nights near 2&#176;C.
                </p>
              </figcaption>
            </div>
          </figure>
        </div>
      </section>

      <section className="full" style={{ background: '#3A1630', zIndex: 6 }}>
        <picture>
          <source media="(max-width: 700px)" srcSet="/retreat/mussoorie/assets/image-ea1e48cd58.jpg" />
          <img
            className="ph"
            src="/retreat/mussoorie/assets/image-0126aff511.jpg"
            alt="A group on mats on a lawn at dusk, practising together by candlelight"
            loading="lazy"
          />
        </picture>
        <div className="shade" />
        <div className="bot">
          <div className="wrap">
            <p className="d slide" style={{ fontSize: 'clamp(38px, 10vw, 84px)' }}>
              Find Yourself.
              <br />
              Lose Yourself.
            </p>
            <p className="d slide" style={{ fontSize: 'clamp(38px, 10vw, 84px)', color: '#FFC14D' }}>
              Find Your People.
            </p>
            <p style={{ marginTop: '14px', maxWidth: '30em' }}>
              Take your wellbeing seriously. You don&apos;t have to take life too seriously.
            </p>
          </div>
        </div>
      </section>

      <section style={{ position: 'relative', zIndex: 6, background: '#F2F5EF', color: '#10201C', padding: '72px 0' }}>
        <div className="wrap">
          <h2 className="d" style={{ fontSize: 'clamp(34px,8vw,64px)' }}>
            Meet your hosts
          </h2>
        </div>
        <div
          className="wrap"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
            gap: '48px 36px',
            alignItems: 'start',
            marginTop: '28px',
          }}
        >
          <div>
            <img
              src="/retreat/mussoorie/assets/image-b68ab3a2ac.jpg"
              alt="Sejal Jain playing crystal singing bowls in a sound healing session"
              loading="lazy"
              style={{
                display: 'block',
                width: '100%',
                maxWidth: '520px',
                aspectRatio: '4 / 5',
                objectFit: 'cover',
                borderRadius: '20px',
              }}
            />
            <h3 className="d" style={{ fontSize: '34px', marginTop: '22px' }}>
              Sejal Jain
            </h3>
            <p style={{ marginTop: '4px', fontWeight: 700 }}>Founder, AUMVEDA | Certified Pattern Coach</p>
            <p style={{ marginTop: '20px', fontSize: '24px', fontWeight: 700, color: '#B8285F' }}>
              &#8220;I decode it. We rewire it.&#8221;
            </p>
            <p style={{ marginTop: '14px' }}>
              Sejal Jain is a Certified Pattern Coach who works at the intersection of behavioural psychology,
              subconscious transformation and holistic well-being.
            </p>
            <p style={{ marginTop: '14px' }}>
              Certified in Hypnosis, Visualization, Manifestation, Breathwork, Meditation and Sound Healing, she brings
              together a range of experiential techniques to help people understand their patterns, shift limiting
              beliefs and develop a more conscious relationship with themselves.
            </p>
            <p style={{ marginTop: '14px' }}>
              Her approach combines inner exploration with practical experiences, encouraging people to move beyond
              familiar patterns, reconnect with themselves and discover new possibilities.
            </p>
            <p style={{ marginTop: '14px' }}>
              For Sejal, transformation begins with awareness — because once you recognise a pattern, you have the power
              to change it.
            </p>
            <p style={{ marginTop: '14px' }}>
              <a
                href="https://www.instagram.com/sejallll.jain/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#8A1F4F', fontWeight: 700, display: 'inline-block', padding: '10px 0' }}
              >
                See Sejal&apos;s sessions on Instagram
              </a>
            </p>
          </div>

          <div>
            <img
              src="/retreat/mussoorie/assets/image-c0295267f7.jpg"
              alt="Ashish Ramani"
              loading="lazy"
              style={{
                display: 'block',
                width: '100%',
                maxWidth: '520px',
                aspectRatio: '4 / 5',
                objectFit: 'cover',
                borderRadius: '20px',
              }}
            />
            <h3 className="d" style={{ fontSize: '34px', marginTop: '22px' }}>
              Ashish Ramani, Mind DetoxX
            </h3>
            <p style={{ marginTop: '20px', fontWeight: 700, color: '#8A1F4F' }}>
              Mind DetoxX Wellness: wellness space, retreats and events
            </p>
            <p style={{ marginTop: '14px' }}>
              We curate unique wellness retreats and extraordinary events, blending mental fitness, mindfulness,
              movement and healing to create unforgettable experiences for the mind, body and soul.
            </p>
          </div>

          <div>
            <img
              src="/retreat/mussoorie/assets/image-69a3a97ea0.jpg"
              alt="Archana Jain"
              loading="lazy"
              style={{
                display: 'block',
                width: '100%',
                maxWidth: '520px',
                aspectRatio: '4 / 5',
                objectFit: 'cover',
                borderRadius: '20px',
              }}
            />
            <h3 className="d" style={{ fontSize: '34px', marginTop: '22px' }}>
              Archana Jain
            </h3>
            <p style={{ marginTop: '20px', fontWeight: 700, color: '#8A1F4F' }}>
              Life coach, numerologist, tarot reader, astrologer, past life regression practitioner
            </p>
            <p style={{ marginTop: '14px' }}>
              With over 20 years of experience in guiding individuals through self-exploration and personal growth,
              Archana Jain brings together diverse practices to help people gain deeper perspectives on themselves and
              their lives.
            </p>
            <p style={{ marginTop: '14px' }}>
              Her work draws upon life coaching, numerology, tarot, astrology and past life regression to create
              opportunities for reflection, self-understanding and exploring different possibilities.
            </p>
            <p style={{ marginTop: '14px' }}>
              At the retreat, she brings an intuitive and experiential approach to self-discovery, inviting participants
              to look beyond familiar patterns, explore new perspectives and connect with themselves more consciously.
            </p>
          </div>
        </div>
      </section>

      <section style={{ position: 'relative', zIndex: 6, background: '#B8285F', color: '#FFFFFF', padding: '64px 0 44px' }}>
        <div
          className="wrap"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: '16px', marginBottom: '22px' }}
        >
          <h2 className="d" style={{ fontSize: 'clamp(34px,8vw,64px)' }}>
            In their words
          </h2>
        </div>
        <div
          className="wrap"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', marginBottom: '16px' }}
        >
          <h3 style={{ fontSize: '22px' }}>Watch their reels</h3>
          <div className="arrows">
            <button type="button" onClick={() => slide(reelsRef.current, -1)} aria-label="Previous">
              &#8592;
            </button>
            <button type="button" onClick={() => slide(reelsRef.current, 1)} aria-label="Next">
              &#8594;
            </button>
          </div>
        </div>
        <div id="reels" ref={reelsRef} className="swipe">
          {[
            { src: '/retreat/mussoorie/assets/video-78727d13a6.mp4', poster: '/retreat/mussoorie/assets/image-93509a4900.jpg', label: 'Testimonial reel 5' },
            { src: '/retreat/mussoorie/assets/video-dadf0cdb70.mp4', poster: '/retreat/mussoorie/assets/image-ad2bb98e2d.jpg', label: 'Testimonial reel 6' },
            { src: '/retreat/mussoorie/assets/video-98aa1ff279.mp4', poster: '/retreat/mussoorie/assets/image-8d20fb1469.jpg', label: 'Testimonial reel 7' },
            { src: '/retreat/mussoorie/assets/video-383035076c.mp4', poster: '/retreat/mussoorie/assets/image-ec09673868.jpg', label: 'Testimonial reel 8' },
            { src: '/retreat/mussoorie/assets/video-9584ae3dce.mp4', poster: '/retreat/mussoorie/assets/image-bb1d7fe824.jpg', label: 'Testimonial reel 1' },
            { src: '/retreat/mussoorie/assets/video-dad455de53.mp4', poster: '/retreat/mussoorie/assets/image-9f2a18db38.jpg', label: 'Testimonial reel 2' },
            { src: '/retreat/mussoorie/assets/video-03ec8a703f.mp4', poster: '/retreat/mussoorie/assets/image-eb9a9fc29d.jpg', label: 'Testimonial reel 3' },
            { src: '/retreat/mussoorie/assets/video-3cfab93d9e.mp4', poster: '/retreat/mussoorie/assets/image-5a80c92a74.jpg', label: 'Testimonial reel 4' },
          ].map((r) => (
            <div
              key={r.src}
              className="reel"
              style={{
                flex: '0 0 min(68%, 300px)',
                scrollSnapAlign: 'start',
                aspectRatio: '9 / 16',
                borderRadius: '20px',
                overflow: 'hidden',
                background: '#8A1F4F',
              }}
            >
              <video
                src={r.src}
                controls
                playsInline
                preload="none"
                poster={r.poster}
                aria-label={r.label}
                onPlay={handleVideoPlay}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', background: '#000' }}
              />
            </div>
          ))}
        </div>
      </section>

      <section style={{ position: 'relative', zIndex: 6, background: '#14332B', padding: '68px 0' }}>
        <div className="wrap" style={{ maxWidth: '860px' }}>
          <h2 className="d" style={{ fontSize: 'clamp(34px, 8.5vw, 60px)', lineHeight: 1.08 }}>
            The Retreat Ends. The Practice Continues.
          </h2>
          <p style={{ marginTop: '18px', fontSize: '20px' }}>Coming home is not the end of the experience.</p>
          <p style={{ marginTop: '18px', fontWeight: 800 }}>For 21 days, continue your journey with:</p>
          <ul className="fit onpine">
            <li>Daily guided practices (10–20 minutes).</li>
            <li>Weekly group check-in sessions.</li>
            <li>A private support group.</li>
            <li>A personalised practice plan to help you carry the experience into everyday life.</li>
          </ul>
          <p className="d" style={{ marginTop: '26px', fontSize: 'clamp(24px, 6vw, 34px)', lineHeight: 1.25, color: '#FFC14D' }}>
            Because real change happens when awareness becomes a daily practice.
          </p>
        </div>
      </section>

      <section style={{ position: 'relative', zIndex: 6, background: '#F2F5EF', color: '#10201C', padding: '68px 0' }}>
        <div className="wrap" style={{ maxWidth: '860px' }}>
          <h2 className="d" style={{ fontSize: 'clamp(34px, 8.5vw, 60px)', lineHeight: 1.08 }}>
            This Might Be Your Kind of Retreat If…
          </h2>
          <ul className="fit">
            <li>You’re doing well in life, but your mind rarely switches off.</li>
            <li>You find yourself repeating the same patterns in relationships or everyday decisions.</li>
            <li>You want to meet interesting people and make meaningful connections.</li>
            <li>You enjoy trying new things and stepping outside your comfort zone.</li>
            <li>You want a break that offers more than just a holiday.</li>
          </ul>
          <p style={{ marginTop: '26px', fontSize: '20px' }}>
            You don’t need to know anyone. You don’t need prior experience with yoga, meditation or healing.
          </p>
          <p className="d" style={{ marginTop: '16px', fontSize: 'clamp(24px, 6vw, 34px)', lineHeight: 1.25, color: '#B8285F' }}>
            Just bring yourself, an open mind and a willingness to participate.
          </p>
          <p style={{ marginTop: '22px', fontSize: '15px', color: '#47584F' }}>
            It isn&apos;t medical or mental health treatment. If you need that now, please see a professional first.
          </p>
        </div>
      </section>

      <section style={{ position: 'relative', zIndex: 6, background: '#B8285F', color: '#FFFFFF', padding: '68px 0' }}>
        <div className="wrap" style={{ maxWidth: '860px' }}>
          <h2 className="d" style={{ fontSize: 'clamp(34px, 8.5vw, 60px)', lineHeight: 1.08 }}>
            Coming Alone? Even Better.
          </h2>
          <p style={{ marginTop: '18px', fontSize: '22px', fontWeight: 700 }}>
            Some of the best friendships begin with a simple hello.
          </p>
          <p style={{ marginTop: '16px', fontSize: '20px' }}>
            Come solo, bring your partner or come with a friend. You’ll meet people, share experiences, discover new
            perspectives and perhaps leave with friendships you didn’t expect to find.
          </p>
          <p className="d" style={{ marginTop: '26px', fontSize: 'clamp(28px, 7vw, 44px)', lineHeight: 1.2, color: '#FFE0A3' }}>
            You arrive as strangers. You leave with stories.
          </p>
        </div>
      </section>

      <RetreatPricingAndAskSection
        priceWaHref={priceWaHref}
        onPriceWhatsAppClick={handlePriceWhatsAppClick}
        onCtaClick={handleCtaClick}
        askRef={askRef}
        nameBoxRef={nameBoxRef}
        datesBoxRef={datesBoxRef}
        readyBoxRef={readyBoxRef}
        name={name}
        setName={setName}
        who={who}
        setWho={setWho}
        dates={dates}
        setDates={setDates}
        ready={ready}
        setReady={setReady}
        badFields={badFields}
        setBadFields={setBadFields}
        errMsg={errMsg}
        sendHref={sendHref}
        handleSendClick={handleSendClick}
      />

      <footer style={{ position: 'relative', zIndex: 6, background: 'linear-gradient(#C9A6C2, #EBD7D3)', padding: '36px 0' }}>
        <div className="wrap" style={{ fontSize: '16px', color: '#241B26' }}>
          <p className="lockup big" style={{ lineHeight: 0, marginBottom: '20px' }}>
            <img
              src="/retreat/mussoorie/assets/image-a10d9db9ba.png"
              alt="Mind DetoxX Wellness"
              loading="lazy"
              style={{ height: '168px', width: 'auto' }}
            />
            <span className="rule" aria-hidden="true" />
            <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', color: '#10201C' }}>
              <img src="/retreat/mussoorie/assets/image-e7066b3f40.png" alt="" style={{ height: '96px', width: 'auto' }} />
              <b style={{ fontSize: '13px', lineHeight: 1, letterSpacing: '0.06em' }}>AUMVEDA</b>
            </span>
            <span className="incollab">In Collaboration</span>
          </p>
          <p>
            AUMVEDA and Mind DetoxX present ज़िंदगी अच्छी है, 23 to 26 January 2027, Mussoorie.{' '}
            <a
              href="https://www.instagram.com/aumvedahealing/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'inline-block', padding: '10px 0' }}
            >
              @aumvedahealing
            </a>
          </p>
          <p style={{ marginTop: '8px', fontSize: '14px' }}>
            Day and dance photos are from earlier sessions, not from this retreat. Scenery photos are stock images from
            Unsplash, by Raju Kumar, Ingmar, Kashish Lamba, Kunal Parmar, Devang Saklani, RAHUL KUMAR
          </p>
          <p style={{ marginTop: '18px', paddingTop: '14px', borderTop: '1px solid #8F6F88' }}>
            Designed by{' '}
            <a
              href="https://noidasedigital.com"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#5C1340', fontWeight: 700, display: 'inline-block', padding: '12px 0' }}
            >
              NoidaSe Digital
            </a>
          </p>
        </div>
      </footer>

      <div className="dock" style={{ transform: dockHidden ? 'translateY(110%)' : undefined }}>
        <span style={{ fontSize: '15px', lineHeight: 1.25 }}>
          <s className="was">₹43,999</s> <b style={{ fontSize: '20px', color: '#FFC14D' }}>₹41,999</b>
          <br />
          Early bird price
        </span>
        <a className="btn go" href="#ask" onClick={() => handleCtaClick('mobile_dock')}>
          Request invite
        </a>
      </div>
    </div>
  )
}
