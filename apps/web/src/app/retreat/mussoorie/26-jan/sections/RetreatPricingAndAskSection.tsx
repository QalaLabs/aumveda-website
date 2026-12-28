'use client'

import type React from 'react'

interface RetreatPricingAndAskSectionProps {
  priceWaHref: string
  onPriceWhatsAppClick: () => void
  onCtaClick: (placement: string) => void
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
  onPriceWhatsAppClick,
  onCtaClick,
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
          <div className="offer px">
            <div className="px-head">
              <p className="invite">Invite-only retreat</p>
              <h2 className="d" style={{ fontSize: 'clamp(30px, 7.5vw, 46px)', lineHeight: 1.1 }}>
                Your Four-Day Experience
              </h2>
            </div>
            <div className="px-price">
              <div className="px-row">
                <span className="off-badge">EARLY BIRD PRICE</span>
                <s className="was" style={{ fontSize: '24px' }}>
                  ₹43,999
                </s>
              </div>
              <p className="d" style={{ fontSize: 'clamp(68px, 19vw, 136px)', lineHeight: 1.15, color: '#B8285F', marginTop: '8px' }}>
                ₹41,999
              </p>
              <p style={{ fontWeight: 700 }}>per person · you save ₹2,000</p>
            </div>
            <div className="px-body">
              <p style={{ fontWeight: 800, fontSize: '20px' }}>Your retreat experience includes:</p>
              <ul>
                <li>3 nights of accommodation (twin sharing).</li>
                <li>All meals during the retreat.</li>
                <li>Complete four-day programme and experiences.</li>
                <li>Guided 21-day post-retreat practice.</li>
              </ul>
              <div className="px-facts">
                <span>Maximum 30 participants.</span>
                <span>Travel to Mussoorie is not included.</span>
              </div>
              <p style={{ marginTop: '22px', fontWeight: 800, fontSize: '19px', textAlign: 'center' }}>
                Request an invite to know more and receive the venue details.
              </p>
              <div className="px-btns">
                <a className="btn go" href="#ask" onClick={() => onCtaClick('price_card')}>
                  Request an invite
                </a>
                <a
                  className="btn"
                  href={priceWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onPriceWhatsAppClick}
                  style={{ background: '#10201C', color: '#FFFFFF' }}
                >
                  WhatsApp us
                </a>
              </div>
            </div>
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
            <s className="was">₹43,999</s> <b>₹41,999</b> per person as the early bird price. You save ₹2,000. Selected
            guests get the venue details. Fill this in, then send it to us on WhatsApp.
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
                ₹41,999 early bird price, stay and meals included. Ready to book if it feels right?{' '}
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
