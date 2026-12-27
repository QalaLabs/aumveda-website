'use client'

import { useEffect, useRef, useState } from 'react'
import { pushDataLayer, trackMetaLead, trackMetaViewContent } from '@/lib/tracking/meta-pixel'
import { useLeadDraft } from '@/hooks/useLeadDraft'
import { CONTACT_PHONE } from '@/lib/contact'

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
      value: 37799,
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
        firstLabel = '₹37,799 after the 10% early bird discount, stay and meals included. Ready to book if it feels right?'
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
      customEventName: 'RetreatEnquiry',
    })

    pushDataLayer('retreat_whatsapp_click', {
      retreat: 'mussoorie-2027-01',
      placement: 'invite_form',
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

    fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true,
    })
      .then((res) => {
        if (res.ok) clearDraft()
      })
      .catch(() => {})
    enquiryIdRef.current = newId()
  }

  let waMsg =
    "Hi! I'd like to request an invite, with the venue details and 10% off, for Zindagi Achhi Hai, Mussoorie, 23 to 26 January."
  if (name.trim()) waMsg += `\nFull name: ${name.trim()}`
  if (who) waMsg += `\nWho is coming?: ${who}`
  if (dates) waMsg += `\nCan you be there 23 to 26 January?: ${dates}`
  if (ready) waMsg += `\nReady to book at \u20b937,799: ${ready}`
  const sendHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}`

  const priceWaHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hi! I'd like to claim the 10% off for Zindagi Achhi Hai in Mussoorie, 23 to 26 January (₹37,799 instead of ₹41,999)."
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
              Four days in the Mussoorie hills to come back to yourself.
            </p>
            <p style={{ marginTop: '8px', color: '#FFC14D', fontWeight: 700 }}>
              23 to 26 January 2027{' '}
              {daysLeft !== null && <span className="count">{`\u00b7 ${daysLeft} days to go`}</span>}
            </p>
            <p className="hinv" style={{ marginTop: '6px' }}>
              <b>Invite-only.</b> Venue shared with selected guests.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', marginTop: '18px' }}>
              <span className="off-badge">EARLY BIRD 10% OFF</span>
              <a className="btn go" href="#price">
                <s className="was">₹41,999</s>&nbsp; ₹37,799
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
          <p style={{ fontSize: 'clamp(22px, 5.6vw, 30px)', lineHeight: 1.35 }}>
            Life won&apos;t become perfect in four days. You will look at your patterns, put a few things down, dance
            with people you met yesterday, and go home with a practice you can keep.
          </p>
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
        <div
          className="wrap"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '18px',
            marginTop: '44px',
          }}
        >
          <p>
            <span className="d" style={{ display: 'block', fontSize: '30px' }}>
              Discover
            </span>
            yourself and your patterns
          </p>
          <p>
            <span className="d" style={{ display: 'block', fontSize: '30px' }}>
              Connect
            </span>
            with people and perspectives
          </p>
          <p>
            <span className="d" style={{ display: 'block', fontSize: '30px' }}>
              Experience
            </span>
            adventure, movement and the unfamiliar
          </p>
          <p>
            <span className="d" style={{ display: 'block', fontSize: '30px' }}>
              Celebrate
            </span>
            life, friendships and joy
          </p>
        </div>
      </section>

      <div id="days" style={{ position: 'relative' }}>
        <section className="day full" aria-label="Day 1" style={{ background: '#14332B' }}>
          <picture>
            <source media="(max-width: 999px)" srcSet="/retreat/mussoorie/assets/image-3b8f7223f4.jpg" />
            <img
              className="ph"
              src="/retreat/mussoorie/assets/image-db0e3faac9.jpg"
              alt="A group in a blindfolded guided meditation in a warmly lit hall"
              loading="lazy"
            />
          </picture>
          <div
            className="shade"
            style={{ background: 'linear-gradient(to top, rgba(7,17,14,.97) 0, rgba(7,17,14,.84) 48%, rgba(7,17,14,0) 80%)' }}
          />
          <div className="bot">
            <div className="wrap">
              <p className="d" style={{ fontSize: 'clamp(44px, 12vw, 96px)', color: '#FFC14D' }}>
                Day 1
              </p>
              <h3 style={{ fontSize: '24px', lineHeight: 1.25 }}>Arrive. Explore. Connect.</h3>
              <p style={{ color: '#C9D8D0' }}>Saturday 23 January</p>
              <ul style={{ maxWidth: '560px' }}>
                <li>
                  <b>The beginning</b>
                  <span>Brain and body assessment, and experiential aura, chakra and energy readings.</span>
                </li>
                <li>
                  <b>Blindfold and networking</b>
                  <span>Meet people beyond first impressions.</span>
                </li>
                <li>
                  <b>Dinner, live music and fun with strangers</b>
                  <span>Strangers tonight. Stories tomorrow.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="day full" aria-label="Day 2" style={{ background: '#14332B' }}>
          <picture>
            <source media="(max-width: 999px)" srcSet="/retreat/mussoorie/assets/image-62a8721d3f.jpg" />
            <img
              className="ph"
              src="/retreat/mussoorie/assets/image-530eeb0d8a.jpg"
              alt="A group doing a floor yoga stretch in a bamboo-roofed hall"
              loading="lazy"
            />
          </picture>
          <div
            className="shade"
            style={{ background: 'linear-gradient(to top, rgba(7,17,14,.97) 0, rgba(7,17,14,.84) 48%, rgba(7,17,14,0) 80%)' }}
          />
          <div className="bot">
            <div className="wrap">
              <p className="d" style={{ fontSize: 'clamp(44px, 12vw, 96px)', color: '#FFC14D' }}>
                Day 2
              </p>
              <h3 style={{ fontSize: '24px', lineHeight: 1.25 }}>Let go. Look within. Discover.</h3>
              <p style={{ color: '#C9D8D0' }}>Sunday 24 January</p>
              <ul style={{ maxWidth: '560px' }}>
                <li>
                  <b>Immersive yoga</b>
                  <span>Get out of your head and into your body, with movement, breath and awareness.</span>
                </li>
                <li>
                  <b>The art of letting go</b>
                  <span>Old memories, guilt, resentment, expectations. Notice what you carry and make room.</span>
                </li>
                <li>
                  <b>Lunch and personal time</b>
                  <span>Pause, breathe, just be.</span>
                </li>
                <li>
                  <b>Understanding yourself</b>
                  <span>Your thought patterns, relationships, self-worth and conditioning.</span>
                </li>
                <li>
                  <b>Dinner, tarot and celebration</b>
                  <span>An evening of intuition and stories.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="day full" aria-label="Day 3" style={{ background: '#14332B' }}>
          <picture>
            <source media="(max-width: 999px)" srcSet="/retreat/mussoorie/assets/image-cdcf9dd0d6.jpg" />
            <img
              className="ph"
              src="/retreat/mussoorie/assets/image-8e9ae985b0.jpg"
              alt="People resting on floating boards in a pool at night during a sound session"
              loading="lazy"
            />
          </picture>
          <div
            className="shade"
            style={{ background: 'linear-gradient(to top, rgba(7,17,14,.97) 0, rgba(7,17,14,.84) 48%, rgba(7,17,14,0) 80%)' }}
          />
          <div className="bot">
            <div className="wrap">
              <p className="d" style={{ fontSize: 'clamp(44px, 12vw, 96px)', color: '#FFC14D' }}>
                Day 3
              </p>
              <h3 style={{ fontSize: '24px', lineHeight: 1.25 }}>Play. Challenge. Reimagine.</h3>
              <p style={{ color: '#C9D8D0' }}>Monday 25 January</p>
              <ul style={{ maxWidth: '560px' }}>
                <li>
                  <b>Trampoline workout</b>
                  <span>Play like nobody&apos;s watching.</span>
                </li>
                <li>
                  <b>The ice bath experience</b>
                  <span>Meet your edge, with breath and body awareness.</span>
                </li>
                <li>
                  <b>The childhood quest</b>
                  <span>A treasure hunt, because growing up needn&apos;t stop the fun.</span>
                </li>
                <li>
                  <b>Understand your mind and body</b>
                  <span>Neuroscience, habits and your nervous system.</span>
                </li>
                <li>
                  <b>The art of manifestation</b>
                  <span>Clarity, intention, visualisation and action.</span>
                </li>
                <li>
                  <b>Your vision board</b>
                  <span>Give your future a picture.</span>
                </li>
                <li>
                  <b>Sound healing</b>
                  <span>Switch off the noise and rest.</span>
                </li>
                <li>
                  <b>Silent dance disco</b>
                  <span>The retreat party. Headphones on, no rules, just dance.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="day full" aria-label="Day 4" style={{ background: '#14332B' }}>
          <picture>
            <source media="(max-width: 999px)" srcSet="/retreat/mussoorie/assets/image-612394b12a.jpg" />
            <img
              className="ph"
              src="/retreat/mussoorie/assets/image-21f0e642a8.jpg"
              alt="A large circle of people sitting and sharing under hanging lamps"
              loading="lazy"
            />
          </picture>
          <div
            className="shade"
            style={{ background: 'linear-gradient(to top, rgba(7,17,14,.97) 0, rgba(7,17,14,.84) 48%, rgba(7,17,14,0) 80%)' }}
          />
          <div className="bot">
            <div className="wrap">
              <p className="d" style={{ fontSize: 'clamp(44px, 12vw, 96px)', color: '#FFC14D' }}>
                Day 4
              </p>
              <h3 style={{ fontSize: '24px', lineHeight: 1.25 }}>Reflect. Celebrate. Return.</h3>
              <p style={{ color: '#C9D8D0' }}>Tuesday 26 January</p>
              <ul style={{ maxWidth: '560px' }}>
                <li>
                  <b>Slow morning</b>
                  <span>No alarms, no rush. Enjoy the mountains.</span>
                </li>
                <li>
                  <b>The closing circle</b>
                  <span>Reflect and acknowledge what you shared.</span>
                </li>
                <li>
                  <b>Closing ceremony and goodbyes</b>
                  <span>Take the memories home.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>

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
              Explore your subconscious.
            </p>
            <p className="d slide" style={{ fontSize: 'clamp(38px, 10vw, 84px)', color: '#FFC14D' }}>
              Then dance with strangers.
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
              src="/retreat/mussoorie/assets/image-931fca3e63.jpg"
              alt="Sejal Jain leading a session on a beach at sunset"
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
              Sejal Jain, AUMVEDA
            </h3>
            <p style={{ marginTop: '20px', fontSize: '24px', fontWeight: 700, color: '#B8285F' }}>
              &#8220;I decode it. We rewire it.&#8221;
            </p>
            <p style={{ marginTop: '14px' }}>
              Sejal Jain is a certified pattern coach and the founder of AUMVEDA, working with sound healing, tarot,
              astrology and nervous system resets. After leading sessions at other people&apos;s retreats, Sejal is now
              co-hosting this one with Ashish.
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
        <div
          className="wrap"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(380px, 100%), 1fr))',
            gap: '32px 72px',
          }}
        >
          <div>
            <h2 className="d" style={{ fontSize: 'clamp(34px,8vw,64px)' }}>
              Then 21 days at home
            </h2>
            <p style={{ marginTop: '18px' }}>
              One guided practice of 10 to 20 minutes a day, a weekly group session, a private chat, and a 30-day plan
              of your own at the end.
            </p>
          </div>
          <div>
            <h2 className="d" style={{ fontSize: 'clamp(34px,8vw,64px)' }}>
              Come if
            </h2>
            <p style={{ marginTop: '14px' }}>
              You are good at your work and tired of overthinking. You keep repeating the same pattern and want to know
              why.
            </p>
            <p style={{ marginTop: '14px', color: '#C9D8D0' }}>
              It isn&apos;t medical or mental health treatment. If you need that now, please see a professional first.
            </p>
          </div>
        </div>
      </section>

      <section id="price" className="full" style={{ zIndex: 6, background: '#1E463B', height: 'auto', padding: '72px 0' }}>
        <picture>
          <source media="(max-width: 700px)" srcSet="/retreat/mussoorie/assets/image-66823a3d9f.jpg" />
          <img
            className="ph"
            src="/retreat/mussoorie/assets/image-aa2b878d13.jpg"
            alt="Orange dusk over Himalayan foothills"
            loading="lazy"
          />
        </picture>
        <div className="shade" style={{ background: 'rgba(7,17,14,.6)' }} />
        <div className="wrap" style={{ maxWidth: '720px' }}>
          <div className="offer">
            <p className="invite">Invite-only retreat</p>
            <br />
            <span className="off-badge big" style={{ lineHeight: 1.15 }}>
              <span style={{ fontSize: '0.55em' }}>EARLY BIRD</span>
              <br />
              10% OFF
            </span>
            <p style={{ fontSize: '20px', marginTop: '16px' }}>Four days, three nights, per person</p>
            <p style={{ fontSize: '30px', marginTop: '8px' }}>
              <s className="was">₹41,999</s>
            </p>
            <p className="d" style={{ fontSize: 'clamp(76px, 22vw, 160px)', lineHeight: 1.2, color: '#B8285F' }}>
              ₹37,799
            </p>
            <p style={{ fontSize: '22px', fontWeight: 800, marginTop: '8px' }}>Early bird discount: you save ₹4,200</p>
            <p style={{ marginTop: '12px' }}>Your stay, all meals, the whole programme and the 21-day practice.</p>
            <p style={{ marginTop: '20px', fontWeight: 800, fontSize: '20px' }}>
              Places are by invitation. To know the venue and get the early bird discount, WhatsApp us or request an invite.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px', marginTop: '14px' }}>
              <a className="btn go" href="#ask">
                Request an invite
              </a>
              <a
                className="btn"
                href={priceWaHref}
                target="_blank"
                rel="noopener noreferrer"
                style={{ background: '#10201C', color: '#FFFFFF' }}
              >
                WhatsApp us
              </a>
            </div>
            <p style={{ marginTop: '16px', fontSize: '15px' }}>
              Rooms are twin sharing. Travel isn&apos;t included, so you come directly to the venue.
            </p>
          </div>
        </div>
      </section>

      <section style={{ position: 'relative', zIndex: 6, background: '#F2F5EF', color: '#10201C', padding: '68px 0' }}>
        <div className="wrap" style={{ maxWidth: '860px' }}>
          <h2 className="d" style={{ fontSize: 'clamp(34px,8vw,64px)' }}>
            Before you ask
          </h2>
          <div style={{ marginTop: '22px', borderBottom: '1px solid #B9C9BF' }}>
            <details>
              <summary>I&apos;d be coming alone. Is that strange?</summary>
              <p>
                Not at all. The whole first evening is about meeting each other, from the blindfold experience to
                dinner and live music.
              </p>
            </details>
            <details>
              <summary>Do I have to talk about private things?</summary>
              <p>
                No. Personal sharing and the more emotional exercises are always voluntary. You can listen, or step out.
              </p>
            </details>
            <details>
              <summary>I&apos;ve never done yoga or meditation.</summary>
              <p>That&apos;s fine. If you have an injury or a health condition, tell us when you message.</p>
            </details>
            <details>
              <summary>Is the brain and body assessment a medical test?</summary>
              <p>
                No. It is there to help you notice things about yourself. It isn&apos;t a diagnosis and doesn&apos;t
                replace a doctor.
              </p>
            </details>
            <details>
              <summary>How do I get there? Who will I share with?</summary>
              <p>
                Travel isn&apos;t included, so you make your own way to the venue in Mussoorie. Rooms are twin sharing.
                The exact venue is shared only with selected guests. Request an invite to know it.
              </p>
            </details>
            <details>
              <summary>How cold will it be?</summary>
              <p>
                Properly cold. January averages run from about 2&#176;C at night to 14&#176;C by day, and it can snow.
                Bring thermals, a heavy jacket, a cap and shoes with grip.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section id="ask" ref={askRef} style={{ position: 'relative', zIndex: 6, background: '#FFB62E', color: '#10201C', padding: '72px 0' }}>
        <div className="wrap" style={{ maxWidth: '720px' }}>
          <h2 className="d" style={{ fontSize: 'clamp(42px,10vw,76px)' }}>
            Request your invite
          </h2>
          <p style={{ marginTop: '10px', fontSize: '20px' }}>
            <s className="was">₹41,999</s> <b>₹37,799</b> per person with the 10% early bird discount. You save ₹4,200.
            Selected guests get the venue details. Fill this in, then send it to us on WhatsApp.
          </p>
          <div className="form">
            <div ref={nameBoxRef} className={badFields.name ? 'bad' : undefined}>
              <label className="lab" htmlFor="f-name">
                Full name <span className="req">*</span>
              </label>
              <input
                id="f-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (badFields.name && e.target.value.trim()) {
                    setBadFields((p) => ({ ...p, name: false }))
                  }
                }}
              />
            </div>

            <fieldset>
              <legend>Who is coming?</legend>
              <div className="opts">
                {['Alone', 'With my partner', 'With a friend'].map((opt) => (
                  <label className="opt" key={opt}>
                    <input type="radio" name="who" value={opt} checked={who === opt} onChange={() => setWho(opt)} />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset ref={datesBoxRef} className={badFields.dates ? 'bad' : undefined}>
              <legend>
                Can you be there 23 to 26 January? <span className="req">*</span>
              </legend>
              <div className="opts">
                {['Yes', 'Need to check leave', 'Not sure'].map((opt) => (
                  <label className="opt" key={opt}>
                    <input
                      type="radio"
                      name="dates"
                      value={opt}
                      checked={dates === opt}
                      onChange={() => {
                        setDates(opt)
                        if (badFields.dates) setBadFields((p) => ({ ...p, dates: false }))
                      }}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset ref={readyBoxRef} className={badFields.ready ? 'bad' : undefined}>
              <legend>
                ₹37,799 after the 10% early bird discount, stay and meals included. Ready to book if it feels right?{' '}
                <span className="req">*</span>
              </legend>
              <div className="opts">
                {['Yes', 'I need a conversation first'].map((opt) => (
                  <label className="opt" key={opt}>
                    <input
                      type="radio"
                      name="ready"
                      value={opt}
                      checked={ready === opt}
                      onChange={() => {
                        setReady(opt)
                        if (badFields.ready) setBadFields((p) => ({ ...p, ready: false }))
                      }}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <p className="err" role="alert">
              {errMsg}
            </p>
            <a className="btn send" href={sendHref} target="_blank" rel="noopener noreferrer" onClick={handleSendClick}>
              Send my request on WhatsApp
            </a>
            <p style={{ fontSize: '15px' }}>
              This opens WhatsApp with your answers filled in. Nothing reaches us until you press send there.
            </p>
            <p>
              Or call{' '}
              <a
                href="tel:+917827368696"
                style={{ color: '#10201C', fontWeight: 700, display: 'inline-block', padding: '10px 0' }}
              >
                +91 78273 68696
              </a>
            </p>
          </div>
        </div>
      </section>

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
          <s className="was">₹41,999</s> <b style={{ fontSize: '20px', color: '#FFC14D' }}>₹37,799</b>
          <br />
          Early bird 10% off
        </span>
        <a className="btn go" href="#ask">
          Request invite
        </a>
      </div>
    </div>
  )
}
