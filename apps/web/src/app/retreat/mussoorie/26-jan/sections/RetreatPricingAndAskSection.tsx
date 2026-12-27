'use client'

import type React from 'react'

interface RetreatPricingAndAskSectionProps {
  priceWaHref: string
  askRef: React.RefObject<HTMLElement>
  nameBoxRef: React.RefObject<HTMLDivElement>
  datesBoxRef: React.RefObject<HTMLFieldSetElement>
  readyBoxRef: React.RefObject<HTMLFieldSetElement>
  name: string
  setName: (val: string) => void
  who: string
  setWho: (val: string) => void
  dates: string
  setDates: (val: string) => void
  ready: string
  setReady: (val: string) => void
  badFields: { name?: boolean; dates?: boolean; ready?: boolean }
  setBadFields: React.Dispatch<React.SetStateAction<{ name?: boolean; dates?: boolean; ready?: boolean }>>
  errMsg: string
  sendHref: string
  handleSendClick: (e: React.MouseEvent<HTMLAnchorElement>) => void
}

export function RetreatPricingAndAskSection({
  priceWaHref,
  askRef,
  nameBoxRef,
  datesBoxRef,
  readyBoxRef,
  name,
  setName,
  who,
  setWho,
  dates,
  setDates,
  ready,
  setReady,
  badFields,
  setBadFields,
  errMsg,
  sendHref,
  handleSendClick,
}: RetreatPricingAndAskSectionProps) {
  return (
    <>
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
    </>
  )
}
