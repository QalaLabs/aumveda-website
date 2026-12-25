'use client'

import { useEffect, useRef, useState, FormEvent } from 'react'
import Link from 'next/link'
import { pushDataLayer, trackMetaLead, trackMetaViewContent } from '@/lib/tracking/meta-pixel'
import { useLeadDraft } from '@/hooks/useLeadDraft'

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_RETREAT_WHATSAPP || ''
const WEBHOOK_URL = process.env.NEXT_PUBLIC_RETREAT_WEBHOOK || '/api/retreat-enquiry'
const TIMEOUT_MS = 12000

const WHATSAPP_TEXT = encodeURIComponent(
  'Hi, I would like to know more about the Mussoorie retreat, 23–26 January.'
)

function cleanPhone(raw: string): string {
  const d = raw.replace(/\D/g, '')
  if (raw.trim().startsWith('+') && !d.startsWith('91')) {
    return d.length >= 8 && d.length <= 15 ? d : ''
  }
  const local = d.replace(/^(0|91)(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(local) ? '91' + local : ''
}

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

type FieldId = 'name' | 'phone' | 'email' | 'consent'

export default function RetreatClient() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [city, setCity] = useState('')
  const [party, setParty] = useState<'solo' | 'friend' | 'couple'>('solo')
  const [room, setRoom] = useState<'undecided' | 'shared' | 'private'>('undecided')
  const [consent, setConsent] = useState(false)
  const [website, setWebsite] = useState('')

  const [errors, setErrors] = useState<Record<FieldId, string>>({
    name: '',
    phone: '',
    email: '',
    consent: '',
  })
  const [touchedInvalid, setTouchedInvalid] = useState<Record<FieldId, boolean>>({
    name: false,
    phone: false,
    email: false,
    consent: false,
  })
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState<{ text: string; kind: '' | 'good' | 'bad' }>({
    text: '',
    kind: '',
  })
  const [barAway, setBarAway] = useState(false)

  const { draftId, clearDraft } = useLeadDraft({
    enabled: status.kind !== 'good',
    tool: 'retreat_enquiry',
    source: 'retreat_page',
    data: {
      name,
      email,
      phone,
      goal: `${party}_${room}`,
      result: 'mussoorie-2027-01',
      metadata: city.trim() ? { city: city.trim(), party, room } : { party, room },
    },
  })

  const enquiryIdRef = useRef<string>(newId())
  const statusRef = useRef<HTMLParagraphElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const consentRef = useRef<HTMLInputElement>(null)
  const heroActsRef = useRef<HTMLDivElement>(null)
  const enquireRef = useRef<HTMLElement>(null)

  const whatsappHref = WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_TEXT}`
    : '#enquire'
  const whatsappProps = WHATSAPP_NUMBER
    ? { target: '_blank' as const, rel: 'noopener noreferrer' }
    : {}

  useEffect(() => {
    trackMetaViewContent({
      contentId: 'mussoorie-2027-01',
      contentName: 'Mussoorie Retreat 2027 (23–26 Jan)',
      contentType: 'product',
      category: 'retreat',
      value: 0,
      currency: 'INR',
    })
  }, [])

  function handleWhatsAppClick(placement: string) {
    pushDataLayer('retreat_whatsapp_click', {
      retreat: 'mussoorie-2027-01',
      placement,
    })
    trackMetaLead({
      leadSource: 'retreat_page',
      tool: 'whatsapp_cta',
      goal: placement,
      result: 'mussoorie-2027-01',
      contentName: 'Mussoorie Retreat 2027',
      contentCategory: 'retreat_whatsapp',
      customEventName: 'RetreatWhatsAppClick',
    })
  }

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return
    const seen = new Set<Element>()
    const watch = new IntersectionObserver((list) => {
      list.forEach((x) => {
        if (x.isIntersecting) seen.add(x.target)
        else seen.delete(x.target)
      })
      setBarAway(seen.size > 0)
    })
    if (heroActsRef.current) watch.observe(heroActsRef.current)
    if (enquireRef.current) watch.observe(enquireRef.current)
    return () => watch.disconnect()
  }, [])

  function validateField(
    id: FieldId,
    overrides?: Partial<{ name: string; phone: string; email: string; consent: boolean }>
  ): string {
    const valName = overrides?.name ?? name
    const valPhone = overrides?.phone ?? phone
    const valEmail = overrides?.email ?? email
    const valConsent = overrides?.consent ?? consent

    if (id === 'name') {
      return valName.trim() ? '' : 'Enter your name.'
    }
    if (id === 'phone') {
      return cleanPhone(valPhone)
        ? ''
        : 'Enter a 10-digit mobile number, or start with + and your country code.'
    }
    if (id === 'email') {
      if (!valEmail) return ''
      const emailOk = emailRef.current ? emailRef.current.validity.valid : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valEmail)
      return emailOk ? '' : 'Check the email address, for example name@example.com.'
    }
    if (id === 'consent') {
      return valConsent ? '' : 'Tick this box so we can reply on WhatsApp.'
    }
    return ''
  }

  function runCheck(
    id: FieldId,
    overrides?: Partial<{ name: string; phone: string; email: string; consent: boolean }>
  ): boolean {
    const message = validateField(id, overrides)
    setErrors((prev) => ({ ...prev, [id]: message }))
    setTouchedInvalid((prev) => ({ ...prev, [id]: Boolean(message) }))
    return !message
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (sending) return

    const fields: FieldId[] = ['name', 'phone', 'email', 'consent']
    const bad = fields.filter((id) => !runCheck(id))
    if (bad.length > 0) {
      setStatus({ text: '', kind: '' })
      const firstBad = bad[0]
      if (firstBad === 'name') nameRef.current?.focus()
      else if (firstBad === 'phone') phoneRef.current?.focus()
      else if (firstBad === 'email') emailRef.current?.focus()
      else if (firstBad === 'consent') consentRef.current?.focus()
      return
    }

    if (website) return // honeypot filled in only by bots

    const query = new URLSearchParams(window.location.search)
    const source: Record<string, string> = {}
    for (const k of [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_content',
      'utm_term',
      'fbclid',
      'gclid',
    ]) {
      const val = query.get(k)
      if (val) source[k] = val.slice(0, 2000)
    }

    const meta = trackMetaLead({
      leadSource: 'retreat_page',
      tool: 'retreat_enquiry',
      goal: `${party}_${room}`,
      result: 'mussoorie-2027-01',
      contentName: 'Mussoorie Retreat 2027',
      contentCategory: 'retreat_enquiry',
      customEventName: 'RetreatEnquiry',
    })

    const body = {
      id: enquiryIdRef.current,
      retreat: 'mussoorie-2027-01',
      name: name.trim(),
      whatsapp: cleanPhone(phone),
      email: email.trim() || null,
      city: city.trim() || null,
      party,
      room,
      whatsapp_consent: true as const,
      source,
      page: window.location.origin + window.location.pathname,
      sent_at: new Date().toISOString(),
      draftId,
      eventId: meta.eventId,
      customEventId: meta.customEventId,
      fbp: meta.fbp,
      fbc: meta.fbc,
    }

    setSending(true)
    setStatus({ text: '', kind: '' })

    const abort = new AbortController()
    const timer = setTimeout(() => abort.abort(), TIMEOUT_MS)

    try {
      const res = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: abort.signal,
      })
      if (!res.ok) throw new Error(String(res.status))

      clearDraft()
      setName('')
      setPhone('')
      setEmail('')
      setCity('')
      setParty('solo')
      setRoom('undecided')
      setConsent(false)
      setErrors({ name: '', phone: '', email: '', consent: '' })
      setTouchedInvalid({ name: false, phone: false, email: false, consent: false })
      enquiryIdRef.current = newId()

      setStatus({ text: 'Enquiry sent. We will reply on WhatsApp.', kind: 'good' })
      requestAnimationFrame(() => statusRef.current?.focus())

      const win = window as Window & { dataLayer?: Record<string, unknown>[] }
      win.dataLayer = win.dataLayer || []
      win.dataLayer.push({ event: 'enquiry_sent' })
    } catch (err) {
      const msg = err instanceof Error ? err.message : ''
      setStatus({
        text:
          msg === '429'
            ? 'Too many enquiries are coming in. Wait a minute, then send again.'
            : 'Your enquiry did not go through. Check your connection and send it again. Your answers are still here.',
        kind: 'bad',
      })
    } finally {
      clearTimeout(timer)
      setSending(false)
    }
  }

  return (
    <div className="retreat-page">
      <a className="skip" href="#main">
        Skip to main content
      </a>

      <header className="hero dark">
        <div className="sky" />
        <nav className="nav" aria-label="Main">
          <div className="wrap">
            <Link className="brand" href="/">
              AUMVEDA
            </Link>
            <ul>
              <li>
                <a href="#days">The four days</a>
              </li>
              <li>
                <a href="#reset">21-Day Reset</a>
              </li>
              <li>
                <a href="#price">Price</a>
              </li>
              <li>
                <a href="#questions">Questions</a>
              </li>
            </ul>
          </div>
        </nav>

        <div className="wrap">
          <div className="title">
            <svg viewBox="-83 -1032 5785 1166" role="img" aria-label="ज़िंदगी अच्छी है">
              <path d="M73 -145 78 -458Q78 -496 74 -552H43Q-83 -552 -83 -642Q-83 -659 -78 -669H55Q53 -679 46 -703Q40 -727 38 -738Q31 -774 31 -798Q31 -879 92 -920Q154 -962 266 -962Q379 -962 546 -920Q712 -879 828 -826Q945 -772 945 -738Q945 -714 923 -705Q787 -772 624 -808Q461 -844 322 -844Q237 -844 194 -818Q152 -792 152 -728Q152 -693 159 -669H220Q346 -669 346 -584Q346 -566 339 -552H199Q211 -506 211 -454L206 -105Q206 -25 221 0Q204 7 179 7Q73 7 73 -145ZM628 15Q628 -10 642 -24Q656 -39 681 -39Q706 -39 728 -17Q750 5 750 30Q750 54 736 68Q722 83 696 83Q671 83 650 62Q628 40 628 15ZM800 -145 804 -335H645Q698 -277 698 -216Q698 -154 665 -123Q632 -92 577 -92Q522 -92 466 -130Q410 -168 375 -220Q340 -272 318 -322Q297 -371 297 -398Q297 -425 310 -437Q324 -449 343 -450Q386 -329 438 -272Q490 -214 533 -214Q563 -214 578 -231Q593 -248 593 -276Q593 -304 567 -337Q479 -348 479 -425Q479 -442 484 -452H805Q805 -527 790 -552H345Q219 -552 219 -642Q219 -659 224 -669H946Q1072 -669 1072 -584Q1072 -566 1065 -552H899Q938 -522 938 -431L933 -105Q933 -25 948 0Q930 7 906 7Q800 7 800 -145ZM1119 -828Q1119 -796 1100 -776Q1081 -757 1048 -757Q1015 -757 987 -785Q959 -813 959 -846Q959 -879 978 -898Q996 -917 1029 -917Q1062 -917 1090 -888Q1119 -860 1119 -828ZM1421 -669Q1547 -669 1547 -584Q1547 -566 1540 -552H1390Q1427 -515 1427 -478Q1427 -440 1399 -413Q1371 -386 1331 -370Q1291 -354 1250 -338Q1210 -321 1182 -294Q1154 -266 1154 -227Q1154 -188 1185 -166Q1216 -143 1252 -143Q1288 -143 1315 -152Q1306 -170 1306 -196Q1306 -223 1328 -244Q1349 -266 1384 -266Q1418 -266 1446 -234Q1473 -201 1473 -160Q1473 -97 1420 -64Q1466 -15 1466 41Q1466 81 1442 108Q1419 134 1381 134Q1343 134 1318 112Q1293 91 1287 57Q1320 51 1341 32Q1362 13 1362 -10Q1362 -34 1358 -43Q1339 -40 1317 -40Q1215 -40 1128 -114Q1041 -187 1041 -277Q1041 -330 1068 -368Q1096 -406 1136 -426Q1175 -446 1214 -460Q1254 -475 1282 -492Q1309 -508 1309 -524Q1309 -540 1302 -552H1064Q938 -552 938 -642Q938 -659 943 -669ZM1903 -145 1908 -448Q1908 -529 1893 -552H1704Q1741 -516 1763 -461Q1785 -406 1785 -345Q1785 -284 1751 -249Q1717 -214 1666 -214Q1615 -214 1572 -252Q1529 -291 1529 -346Q1529 -377 1546 -394Q1563 -410 1588 -410Q1626 -410 1651 -372Q1663 -388 1663 -423Q1663 -504 1600 -552H1545Q1419 -552 1419 -642Q1419 -659 1424 -669H2051Q2177 -669 2177 -584Q2177 -566 2170 -552H2002Q2041 -522 2041 -431L2036 -105Q2036 -25 2051 0Q2034 7 2009 7Q1903 7 1903 -145ZM2187 -145 2192 -469Q2192 -500 2190 -552H2157Q2031 -552 2031 -642Q2031 -659 2036 -669H2180Q2154 -850 2056 -850Q2021 -850 2000 -826Q1980 -802 1980 -770Q1980 -739 1996 -714Q1984 -706 1965 -706Q1923 -706 1895 -744Q1867 -783 1867 -836Q1867 -889 1906 -926Q1944 -962 2002 -962Q2100 -962 2176 -880Q2252 -797 2292 -669H2334Q2460 -669 2460 -584Q2460 -566 2453 -552H2318Q2325 -506 2325 -453L2320 -105Q2320 -25 2335 0Q2318 7 2293 7Q2187 7 2187 -145ZM3391 -431 3386 -105Q3386 -25 3401 0Q3383 7 3359 7Q3253 7 3253 -137Q3253 -183 3263 -246Q3247 -242 3218 -242Q3188 -242 3148 -258Q3155 -230 3155 -209Q3155 -148 3112 -107Q3070 -66 3002 -66Q2935 -66 2879 -94Q2823 -122 2787 -160Q2751 -199 2729 -237Q2707 -275 2707 -297Q2707 -333 2749 -346Q2783 -278 2836 -230Q2890 -183 2957 -183Q2996 -183 3023 -204Q3050 -226 3050 -265Q3050 -287 3040 -304Q3029 -321 3020 -325Q2989 -313 2948 -313Q2907 -313 2872 -334Q2837 -355 2837 -390Q2837 -425 2859 -442Q2881 -458 2913 -458Q2945 -458 2977 -444Q3033 -478 3033 -522Q3033 -546 3014 -558Q2996 -570 2965 -570Q2934 -570 2896 -556Q2858 -543 2833 -522Q2792 -549 2792 -591Q2792 -633 2830 -655Q2869 -677 2918 -677Q3004 -677 3066 -617Q3128 -557 3128 -472Q3128 -410 3086 -368Q3125 -344 3172 -344Q3220 -344 3257 -372Q3258 -394 3258 -460Q3258 -526 3241 -552L3242 -553Q3146 -560 3146 -642Q3146 -659 3151 -669H3409Q3535 -669 3535 -584Q3535 -566 3528 -552H3350Q3391 -522 3391 -431ZM4366 -256Q4360 -246 4346 -246Q4316 -246 4290 -285Q4265 -324 4265 -368Q4265 -412 4282 -445Q4298 -478 4327 -494Q4324 -533 4309 -552H4105Q4040 -517 4040 -444Q4040 -423 4046 -402Q4079 -416 4118 -416Q4158 -416 4186 -396Q4214 -376 4214 -346Q4214 -315 4190 -298Q4165 -281 4137 -281Q4109 -281 4081 -288Q4042 -263 4042 -220Q4042 -178 4082 -152Q4121 -126 4181 -126Q4278 -126 4358 -185Q4438 -244 4438 -343Q4438 -392 4407 -392Q4382 -392 4369 -364Q4356 -335 4356 -304Q4356 -272 4366 -256ZM4510 -669Q4636 -669 4636 -584Q4636 -566 4629 -552H4405Q4429 -532 4436 -487Q4480 -463 4506 -410Q4531 -357 4531 -295Q4531 -170 4450 -96Q4370 -22 4241 -22Q4158 -22 4082 -59Q4007 -96 3968 -158Q3916 -108 3844 -108Q3752 -108 3682 -178Q3613 -247 3613 -318Q3613 -338 3619 -358Q3591 -348 3560 -348Q3528 -348 3498 -370Q3469 -392 3469 -437Q3469 -454 3474 -464H3718Q3844 -464 3844 -379Q3844 -363 3837 -349H3802Q3764 -349 3738 -331Q3711 -313 3711 -282Q3711 -251 3733 -234Q3755 -216 3788 -216Q3822 -216 3851 -231Q3880 -246 3896 -262Q3913 -279 3940 -310Q3966 -342 3981 -356Q3931 -416 3931 -486Q3931 -523 3945 -555Q3927 -552 3898 -552H3506Q3380 -552 3380 -642Q3380 -659 3385 -669ZM4649 -145 4654 -469Q4654 -500 4652 -552H4619Q4493 -552 4493 -642Q4493 -659 4498 -669H4642Q4616 -850 4518 -850Q4483 -850 4462 -826Q4442 -802 4442 -770Q4442 -739 4458 -714Q4446 -706 4427 -706Q4385 -706 4357 -744Q4329 -783 4329 -836Q4329 -889 4368 -926Q4406 -962 4464 -962Q4562 -962 4638 -880Q4714 -797 4754 -669H4796Q4922 -669 4922 -584Q4922 -566 4915 -552H4780Q4787 -506 4787 -453L4782 -105Q4782 -25 4797 0Q4780 7 4755 7Q4649 7 4649 -145ZM5331 -482 5419 -481Q5457 -481 5457 -509Q5457 -521 5448 -533Q5439 -545 5425 -552H5195Q5069 -552 5069 -642Q5069 -659 5074 -669H5576Q5702 -669 5702 -584Q5702 -566 5695 -552H5513Q5561 -508 5561 -453Q5561 -415 5533 -390Q5505 -365 5452 -365L5363 -366Q5298 -366 5298 -318Q5298 -301 5307 -283Q5344 -298 5388 -298Q5475 -298 5538 -240Q5601 -183 5601 -120Q5601 -79 5574 -53Q5548 -27 5512 -27Q5475 -27 5448 -47Q5421 -67 5416 -103Q5452 -108 5472 -124Q5493 -141 5493 -160Q5493 -180 5480 -191Q5466 -202 5441 -202Q5395 -202 5357 -170Q5319 -139 5319 -84Q5319 -30 5374 6Q5429 42 5501 42Q5529 42 5558 36Q5565 50 5565 68Q5565 87 5544 102Q5524 116 5487 116Q5372 116 5286 42Q5200 -31 5200 -132Q5200 -201 5246 -245Q5191 -306 5191 -370Q5191 -419 5226 -450Q5261 -482 5331 -482ZM5445 -912Q5486 -805 5486 -705Q5486 -683 5484 -670Q5479 -635 5443 -624Q5317 -760 5246 -760Q5220 -760 5200 -746Q5179 -732 5173 -708Q5139 -708 5113 -732Q5087 -757 5087 -794Q5087 -831 5116 -854Q5145 -877 5186 -877Q5247 -877 5310 -837Q5372 -797 5418 -744Q5384 -901 5309 -901Q5285 -901 5261 -886Q5228 -912 5228 -950Q5228 -987 5250 -1010Q5273 -1032 5312 -1032Q5352 -1032 5388 -998Q5425 -964 5445 -912Z" />
            </svg>
          </div>
        </div>

        <div className="hills" aria-hidden="true">
          <svg viewBox="0 0 1600 420">
            <path
              fill="#8d6072"
              d="M0 420V68L0 68L48 83L92 83L130 75L161 79L192 92L238 89L283 110L316 134L360 139L406 143L447 141L485 122L522 129L570 140L609 132L657 143L703 128L742 121L782 136L812 139L857 150L885 170L918 170L955 153L1005 150L1041 141L1082 130L1116 141L1150 135L1197 103L1225 97L1269 87L1302 70L1332 74L1360 90L1407 99L1450 101L1477 103L1526 98L1562 96L1602 112L1636 110V420z"
            />
            <path
              fill="#5b3f50"
              d="M0 420V207L0 207L24 216L57 217L79 208L102 217L135 230L174 249L207 241L231 236L261 239L286 230L307 217L336 208L367 213L397 221L426 216L465 232L501 245L527 237L554 224L588 227L625 238L663 240L684 234L721 252L760 249L782 236L817 211L840 206L878 193L901 172L924 162L960 172L991 178L1015 172L1038 163L1062 160L1086 161L1125 159L1151 153L1176 157L1212 185L1235 197L1260 190L1295 197L1321 202L1344 205L1369 191L1397 177L1435 184L1467 193L1491 182L1528 191L1554 195L1588 202L1613 190V420z"
            />
            <path
              className="lights"
              d="M968 208h0M1309 207h0M1369 274h0M997 219h0M503 255h0M960 224h0M371 228h0M399 284h0M1000 182h0M1006 185h0M471 245h0M1090 185h0M917 219h0M1038 187h0M495 275h0M986 216h0M1050 209h0M1049 199h0M1088 195h0M444 272h0M1016 179h0M1292 209h0M952 232h0M1372 241h0M1018 197h0M1004 188h0M467 248h0M934 191h0M495 257h0M994 212h0M1307 213h0M1049 198h0M515 270h0M302 268h0M520 254h0M995 189h0M968 218h0M535 284h0M1113 169h0M1030 173h0M999 240h0M998 230h0M957 198h0M933 214h0M998 185h0M1306 254h0M944 186h0M352 237h0M956 187h0M1001 204h0M974 217h0M958 231h0M1288 222h0M924 178h0M484 281h0M1006 204h0M1327 210h0M943 180h0M923 185h0M1310 305h0M497 286h0M1363 254h0M461 244h0M1037 180h0M563 288h0M1014 198h0M970 224h0M401 229h0M1027 186h0M1037 195h0M1352 214h0M393 232h0M940 179h0M1039 205h0M396 263h0M1280 206h0M421 227h0M532 247h0M1009 199h0M1056 201h0M1010 187h0M1015 211h0M417 237h0M1245 259h0M441 229h0M932 184h0M1017 183h0M986 201h0M1294 207h0M1004 197h0M1067 182h0M982 225h0M431 257h0M463 243h0M969 183h0"
            />
            <path
              fill="#2a1f1d"
              d="M0 420V336L0 336L35 320L62 317L91 310L115 298L153 298L187 309L219 304L258 299L296 302L339 297L379 294L414 309L444 314L478 316L514 314L550 313L578 303L618 289L644 291L669 297L705 299L735 296L765 304L804 308L833 298L873 305L914 317L949 327L985 341L1012 356L1037 357L1061 356L1099 351L1139 353L1174 347L1213 338L1257 348L1285 343L1318 332L1361 332L1389 323L1423 313L1458 319L1487 328L1530 334L1560 335L1601 341V420zM8 294l5.4 15.0h-2.1l5.4 11.6h-2.5l6.2 14.1h-24.9l6.2 -14.1h-2.5l5.4 -11.6h-2.1zM38 289l4.3 12.0h-1.7l4.3 9.3h-2.0l5.0 11.3h-19.9l5.0 -11.3h-2.0l4.3 -9.3h-1.7zM58 265l7.4 20.6h-2.9l7.4 16.0h-3.4l8.6 19.5h-34.3l8.6 -19.5h-3.4l7.4 -16.0h-2.9zM96 280l3.8 10.6h-1.5l3.8 8.3h-1.8l4.4 10.0h-17.7l4.4 -10.0h-1.8l3.8 -8.3h-1.5zM116 251l6.7 18.6h-2.6l6.7 14.5h-3.1l7.8 17.6h-31.0l7.8 -17.6h-3.1l6.7 -14.5h-2.6zM142 258l5.7 15.7h-2.2l5.7 12.2h-2.6l6.5 14.8h-26.1l6.5 -14.8h-2.6l5.7 -12.2h-2.2zM180 280l3.7 10.4h-1.4l3.7 8.1h-1.7l4.3 9.8h-17.3l4.3 -9.8h-1.7l3.7 -8.1h-1.4zM206 259l6.5 18.1h-2.5l6.5 14.1h-3.0l7.6 17.1h-30.2l7.6 -17.1h-3.0l6.5 -14.1h-2.5zM244 275l3.6 10.0h-1.4l3.6 7.8h-1.7l4.2 9.5h-16.7l4.2 -9.5h-1.7l3.6 -7.8h-1.4zM282 258l6.1 16.9h-2.3l6.1 13.1h-2.8l7.0 15.9h-28.1l7.0 -15.9h-2.8l6.1 -13.1h-2.3zM312 273l3.8 10.6h-1.5l3.8 8.2h-1.8l4.4 10.0h-17.6l4.4 -10.0h-1.8l3.8 -8.2h-1.5zM325 271l3.9 10.9h-1.5l3.9 8.5h-1.8l4.6 10.3h-18.2l4.6 -10.3h-1.8l3.9 -8.5h-1.5zM351 253l6.0 16.7h-2.3l6.0 13.0h-2.8l7.0 15.8h-27.8l7.0 -15.8h-2.8l6.0 -13.0h-2.3zM375 234l8.5 23.6h-3.3l8.5 18.4h-3.9l9.9 22.3h-39.4l9.9 -22.3h-3.9l8.5 -18.4h-3.3zM401 274l4.2 11.5h-1.6l4.2 8.9h-1.9l4.8 10.9h-19.2l4.8 -10.9h-1.9l4.2 -8.9h-1.6zM417 276l4.8 13.2h-1.8l4.8 10.3h-2.2l5.5 12.5h-22.0l5.5 -12.5h-2.2l4.8 -10.3h-1.8zM455 263l7.3 20.2h-2.8l7.3 15.7h-3.4l8.4 19.1h-33.7l8.4 -19.1h-3.4l7.3 -15.7h-2.8zM468 250l9.3 25.7h-3.6l9.3 20.0h-4.3l10.7 24.3h-42.9l10.7 -24.3h-4.3l9.3 -20.0h-3.6zM484 266l7.0 19.3h-2.7l7.0 15.0h-3.2l8.1 18.3h-32.2l8.1 -18.3h-3.2l7.0 -15.0h-2.7zM497 274l5.9 16.2h-2.3l5.9 12.6h-2.7l6.8 15.3h-27.0l6.8 -15.3h-2.7l5.9 -12.6h-2.3zM517 247l9.5 26.2h-3.6l9.5 20.4h-4.4l10.9 24.8h-43.7l10.9 -24.8h-4.4l9.5 -20.4h-3.6zM541 287l3.7 10.2h-1.4l3.7 7.9h-1.7l4.2 9.6h-16.9l4.2 -9.6h-1.7l3.7 -7.9h-1.4zM631 228l8.7 24.2h-3.4l8.7 18.8h-4.0l10.1 22.9h-40.3l10.1 -22.9h-4.0l8.7 -18.8h-3.4zM647 255l5.2 14.4h-2.0l5.2 11.2h-2.4l6.0 13.6h-23.9l6.0 -13.6h-2.4l5.2 -11.2h-2.0zM671 267l4.3 11.9h-1.6l4.3 9.2h-2.0l4.9 11.2h-19.8l4.9 -11.2h-2.0l4.3 -9.2h-1.6zM701 270l4.1 11.4h-1.6l4.1 8.9h-1.9l4.7 10.8h-19.0l4.7 -10.8h-1.9l4.1 -8.9h-1.6zM714 261l5.3 14.7h-2.0l5.3 11.4h-2.4l6.1 13.9h-24.5l6.1 -13.9h-2.4l5.3 -11.4h-2.0zM744 239l8.5 23.5h-3.3l8.5 18.2h-3.9l9.8 22.2h-39.1l9.8 -22.2h-3.9l8.5 -18.2h-3.3zM760 271l4.5 12.5h-1.7l4.5 9.7h-2.1l5.2 11.8h-20.8l5.2 -11.8h-2.1l4.5 -9.7h-1.7zM773 255l7.0 19.4h-2.7l7.0 15.1h-3.2l8.1 18.3h-32.4l8.1 -18.3h-3.2l7.0 -15.1h-2.7zM811 253l7.4 20.4h-2.8l7.4 15.9h-3.4l8.5 19.3h-34.0l8.5 -19.3h-3.4l7.4 -15.9h-2.8zM827 260l5.7 15.8h-2.2l5.7 12.3h-2.6l6.6 14.9h-26.3l6.6 -14.9h-2.6l5.7 -12.3h-2.2zM851 253l6.8 18.8h-2.6l6.8 14.6h-3.1l7.8 17.8h-31.4l7.8 -17.8h-3.1l6.8 -14.6h-2.6zM871 278l3.8 10.4h-1.5l3.8 8.1h-1.7l4.4 9.9h-17.4l4.4 -9.9h-1.7l3.8 -8.1h-1.5zM887 283l3.8 10.4h-1.4l3.8 8.1h-1.7l4.3 9.8h-17.3l4.3 -9.8h-1.7l3.8 -8.1h-1.4zM977 305l4.7 12.9h-1.8l4.7 10.0h-2.2l5.4 12.2h-21.5l5.4 -12.2h-2.2l4.7 -10.0h-1.8zM1067 301l7.6 21.1h-2.9l7.6 16.4h-3.5l8.8 19.9h-35.2l8.8 -19.9h-3.5l7.6 -16.4h-2.9zM1091 309l6.0 16.7h-2.3l6.0 13.0h-2.8l7.0 15.8h-27.9l7.0 -15.8h-2.8l6.0 -13.0h-2.3zM1107 314l5.3 14.8h-2.1l5.3 11.5h-2.5l6.2 14.0h-24.6l6.2 -14.0h-2.5l5.3 -11.5h-2.1zM1197 292l7.0 19.5h-2.7l7.0 15.1h-3.2l8.1 18.4h-32.5l8.1 -18.4h-3.2l7.0 -15.1h-2.7zM1287 298l6.2 17.2h-2.4l6.2 13.4h-2.9l7.2 16.2h-28.7l7.2 -16.2h-2.9l6.2 -13.4h-2.4zM1300 301l5.3 14.5h-2.0l5.3 11.3h-2.4l6.1 13.7h-24.2l6.1 -13.7h-2.4l5.3 -11.3h-2.0zM1316 273l8.3 23.1h-3.2l8.3 18.0h-3.8l9.6 21.8h-38.5l9.6 -21.8h-3.8l8.3 -18.0h-3.2zM1346 277l7.7 21.4h-3.0l7.7 16.7h-3.6l8.9 20.2h-35.7l8.9 -20.2h-3.6l7.7 -16.7h-3.0zM1376 293l4.9 13.6h-1.9l4.9 10.6h-2.3l5.7 12.8h-22.6l5.7 -12.8h-2.3l4.9 -10.6h-1.9zM1400 270l7.0 19.3h-2.7l7.0 15.0h-3.2l8.0 18.2h-32.1l8.0 -18.2h-3.2l7.0 -15.0h-2.7zM1416 268l6.7 18.4h-2.6l6.7 14.3h-3.1l7.7 17.4h-30.7l7.7 -17.4h-3.1l6.7 -14.3h-2.6zM1432 252l8.8 24.5h-3.4l8.8 19.0h-4.1l10.2 23.1h-40.8l10.2 -23.1h-4.1l8.8 -19.0h-3.4zM1445 260l7.9 22.0h-3.1l7.9 17.1h-3.7l9.2 20.7h-36.6l9.2 -20.7h-3.7l7.9 -17.1h-3.1zM1471 286l5.2 14.3h-2.0l5.2 11.1h-2.4l6.0 13.5h-23.9l6.0 -13.5h-2.4l5.2 -11.1h-2.0zM1484 259l9.5 26.3h-3.7l9.5 20.5h-4.4l11.0 24.8h-43.8l11.0 -24.8h-4.4l9.5 -20.5h-3.7zM1500 300l4.1 11.4h-1.6l4.1 8.9h-1.9l4.8 10.8h-19.0l4.8 -10.8h-1.9l4.1 -8.9h-1.6zM1526 291l6.0 16.6h-2.3l6.0 12.9h-2.8l6.9 15.7h-27.6l6.9 -15.7h-2.8l6.0 -12.9h-2.3zM1542 277l8.1 22.4h-3.1l8.1 17.5h-3.7l9.4 21.2h-37.4l9.4 -21.2h-3.7l8.1 -17.5h-3.1zM1558 305l4.3 12.0h-1.7l4.3 9.3h-2.0l5.0 11.3h-20.0l5.0 -11.3h-2.0l4.3 -9.3h-1.7zM1584 293l6.4 17.8h-2.5l6.4 13.9h-3.0l7.4 16.8h-29.7l7.4 -16.8h-3.0l6.4 -13.9h-2.5z"
            />
          </svg>
        </div>

        <div className="wrap hero-copy" id="main" tabIndex={-1}>
          <div>
            <p className="meaning">Zindagi Achhi Hai (“life is good”), by AUMVEDA</p>
            <h1>
              A wellness and <span style={{ whiteSpace: 'nowrap' }}>self-discovery</span> retreat in Mussoorie
            </h1>
            <p className="when">
              23–26 January 2027, Mussoorie, Uttarakhand
              <br />3 nights, 4 days, up to 30 people
            </p>
          </div>
          <div>
            <p className="lead">
              Zindagi Achhi Hai is a 4-day wellness retreat in Mussoorie by AUMVEDA, designed for adults of about 30 to
              45. A group of up to 30 people shares guided self-discovery sessions, yoga, sound healing, time outdoors
              and live music. A 21-day guided programme follows at home.
            </p>
            <div className="acts" ref={heroActsRef}>
              <a
                className="btn btn-main"
                data-whatsapp
                href={whatsappHref}
                onClick={() => handleWhatsAppClick('hero')}
                {...whatsappProps}
              >
                Enquire on WhatsApp
              </a>
              <a className="btn btn-line" href="#days">
                See the four days
              </a>
            </div>
            <p className="note">Republic Day long weekend. One day of leave if you work Monday to Friday.</p>
          </div>
        </div>
      </header>

      <main>
        <section className="band">
          <div className="wrap why">
            <div>
              <h2>A self-discovery retreat with room to laugh</h2>
              <p className="first">
                Four days in the mountains to understand yourself better, and enjoy yourself while you do.
              </p>
              <p>
                Most weeks leave little space to ask why we think, react and relate the way we do. Zindagi Achhi Hai
                sets aside four days for that question, with guided sessions to explore it.
              </p>
              <p>
                You will also hike, dance, eat well and sit around a bonfire with people you have just met. Personal
                growth and a good time belong in the same weekend.
              </p>
              <p>
                It is designed for adults of roughly 30 to 45. Come alone, with a friend or as a couple. All genders are
                welcome. This is not a silent retreat, a yoga teacher training or a treatment programme.
              </p>
            </div>
            <div className="facts">
              <h3>The retreat at a glance</h3>
              <dl>
                <div>
                  <dt>Dates</dt>
                  <dd>Saturday 23 to Tuesday 26 January 2027</dd>
                </div>
                <div>
                  <dt>Place</dt>
                  <dd>
                    <i data-tbc="">Venue name</i>, Mussoorie, Uttarakhand
                  </dd>
                </div>
                <div>
                  <dt>Length</dt>
                  <dd>3 nights, 4 days</dd>
                </div>
                <div>
                  <dt>Group size</dt>
                  <dd>Up to 30 people</dd>
                </div>
                <div>
                  <dt>Designed for</dt>
                  <dd>Adults of about 30 to 45, coming solo, with friends or as a couple</dd>
                </div>
                <div>
                  <dt>Price</dt>
                  <dd>
                    From <i data-tbc="">₹ price</i> per person
                  </dd>
                </div>
                <div>
                  <dt>Nearest airport</dt>
                  <dd>Jolly Grant, Dehradun, about 57 km by road</dd>
                </div>
                <div>
                  <dt>Afterwards</dt>
                  <dd>21-Day Reset, guided from home</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section className="do">
          <div className="wrap">
            <h2>
              Yoga, guided <span style={{ whiteSpace: 'nowrap' }}>self-discovery</span>, sound healing and a party
            </h2>
            <div className="hang">
              <ul>
                <li>
                  <div className="cloth" style={{ background: '#f5b58c' }}>
                    <svg viewBox="0 0 160 160" aria-hidden="true">
                      <circle cx="80" cy="66" r="58" fill="#fbd9bd" />
                      <g fill="#2a1f1d">
                        <circle cx="80" cy="46" r="13" />
                        <path d="M80 62c-15 0-20 8-20 20l3 34h34l3-34c0-12-5-20-20-20z" />
                        <path d="M22 134c4-14 30-24 58-24s54 10 58 24c-10 8-34 10-58 5-24 5-48 3-58-5z" />
                      </g>
                      <path stroke="#2a1f1d" strokeWidth="9" d="M65 72 42 98l-6 26M95 72l23 26 6 26" />
                    </svg>
                  </div>
                  <h3>Move</h3>
                  <p>Yoga, Mat Pilates, dance aerobics and walks in the hills.</p>
                </li>
                <li>
                  <div className="cloth" style={{ background: 'var(--dusk)' }}>
                    <svg viewBox="0 0 160 160" aria-hidden="true">
                      <path
                        fill="#fff6ef"
                        d="M80 46C62 34 36 32 16 38v84c20-6 46-4 64 8 18-12 44-14 64-8V38c-20-6-46-4-64 8z"
                      />
                      <path
                        stroke="#4b3b57"
                        d="M80 48v80M30 58c12-2 24 0 36 5M30 76c12-2 24 0 36 5M30 94c12-2 18-1 26 2M94 63c8-4 16-6 24-6"
                      />
                      <path fill="#ffa667" d="m98 104 34-52 13 9-34 51-15 6z" />
                    </svg>
                  </div>
                  <h3>Discover</h3>
                  <p>
                    Guided sessions on thought patterns, emotional triggers and relationships, with journaling and
                    exercises based on cognitive behavioural therapy (CBT).
                  </p>
                </li>
                <li>
                  <div className="cloth" style={{ background: '#e8b4b4' }}>
                    <svg viewBox="0 0 160 160" aria-hidden="true">
                      <path
                        fill="#2a1f1d"
                        d="M52 150v-26c-18-12-28-28-28-50 0-34 26-60 60-60 32 0 54 22 55 52l13 26c2 4 0 6-4 7l-9 2v17c0 9-6 14-15 14h-16v18z"
                      />
                      <path
                        stroke="#ffa667"
                        d="M80 72h.1M66 72a15 15 0 1 1 15 15M52 72a29 29 0 1 1 29 29"
                      />
                    </svg>
                  </div>
                  <h3>Learn</h3>
                  <p>
                    A plain-language introduction to the brain and nervous system, with a brain and body assessment by{' '}
                    <i data-tbc="">provider</i>.
                  </p>
                </li>
                <li>
                  <div className="cloth" style={{ background: '#8d6072' }}>
                    <svg viewBox="0 0 160 160" aria-hidden="true">
                      <path fill="#ffa667" d="M26 84h108c0 32-20 54-54 54S26 116 26 84z" />
                      <path fill="#ffcfa6" d="M20 76h120v12H20z" />
                      <path
                        stroke="#fff6ef"
                        d="M56 60c-8-8-8-16 0-24M80 60c-8-10-8-24 0-34M104 60c-8-8-8-16 0-24"
                      />
                      <path stroke="#2a1f1d" strokeWidth="8" d="m122 66 24-40" />
                    </svg>
                  </div>
                  <h3>Release</h3>
                  <p>
                    Breathwork, sound healing, guided visualisation and Yoga Nidra, a guided relaxation done lying down.
                  </p>
                </li>
                <li>
                  <div className="cloth" style={{ background: 'var(--hill)' }}>
                    <svg viewBox="0 0 160 160" aria-hidden="true">
                      <path
                        fill="#f58c4c"
                        d="M82 14c4 26 38 38 38 74 0 24-17 40-40 40s-40-16-40-38c0-18 12-26 16-42 8 6 11 12 12 20 10-14 16-32 14-54z"
                      />
                      <path
                        fill="#ffd58a"
                        d="M82 70c2 14 18 20 18 36 0 13-9 22-20 22s-20-9-20-20c0-10 6-14 9-22 4 3 5 6 6 10 5-8 8-16 7-26z"
                      />
                      <path stroke="#b98a72" strokeWidth="10" d="m36 146 88-18M36 128l88 18" />
                    </svg>
                  </div>
                  <h3>Celebrate</h3>
                  <p>Live music, shared dinners, a bonfire and a closing party.</p>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section id="days">
          <div className="wrap days-head">
            <h2>Your 4-day Mussoorie retreat itinerary</h2>
            <p>
              On clear winter evenings an orange line can appear across the horizon below Mussoorie. It is called the
              winter line, and with luck you will see it on the first night.
            </p>
          </div>
          <ol className="days">
            <li className="day d1">
              <div>
                <p className="date">Day 1, Saturday 23 January</p>
                <h3>Pause</h3>
                <p>
                  Arrive, settle in and meet the group. An opening circle and a blindfold activity break the ice. The
                  evening is dinner and live music.
                </p>
              </div>
              <svg viewBox="0 0 400 240" aria-hidden="true">
                <path fill="#ffa667" d="M0 62h400v7H0z" />
                <use href="#retreat-back" fill="#7a4c60" />
                <use href="#retreat-front" fill="#2a1f1d" />
              </svg>
            </li>
            <li className="day d2">
              <div>
                <p className="date">Day 2, Sunday 24 January</p>
                <h3>Discover</h3>
                <p>
                  Start with yoga and meditation. Two guided sessions, The Art of Letting Go and Understanding Yourself,
                  look at patterns and how they form. There is free time after lunch.
                </p>
              </div>
              <svg viewBox="400 0 400 240" aria-hidden="true">
                <circle cx="690" cy="44" r="26" fill="#fff" />
                <use href="#retreat-back" fill="#8fb0b8" />
                <use href="#retreat-front" fill="#39514c" />
              </svg>
            </li>
            <li className="day d3">
              <div>
                <p className="date">Day 3, Monday 25 January</p>
                <h3>Release and reconnect</h3>
                <p>
                  Spend the morning outdoors. Learn how the brain and body respond to stress, then slow down with sound
                  healing and Yoga Nidra. The retreat party is at night.
                </p>
              </div>
              <svg viewBox="800 0 400 240" aria-hidden="true">
                <g transform="translate(800)">
                  <path
                    className="lights"
                    style={{ stroke: '#fff', strokeWidth: 2.4 }}
                    d="M350 184h0M86 48h0M314 178h0M306 183h0M160 71h0M23 143h0M8 85h0M354 170h0M60 50h0M292 171h0M380 5h0M303 43h0M337 69h0M352 30h0M362 102h0M228 109h0M83 17h0M81 154h0M278 32h0M371 145h0M22 57h0M271 171h0M295 148h0M229 11h0M343 83h0M358 36h0M202 148h0M334 106h0M225 139h0M343 26h0M348 76h0M87 43h0M373 150h0M153 123h0M6 26h0M92 57h0M322 64h0M117 105h0M27 79h0M223 88h0M140 156h0M226 17h0M257 23h0M301 104h0M377 114h0M60 61h0"
                  />
                </g>
                <use href="#retreat-back" fill="#3b2f58" />
                <use href="#retreat-front" fill="#120f1f" />
                <path fill="none" stroke="#6c5a86" strokeWidth="2" d="M800 150q100 60 200 10t200 0" />
                <path
                  className="lights"
                  style={{ strokeWidth: 9 }}
                  d="M826 163h0M862 176h0M900 182h0M940 180h0M976 170h0M1014 156h0M1050 145h0M1090 140h0M1130 141h0M1168 146h0"
                />
              </svg>
            </li>
            <li className="day d4">
              <div>
                <p className="date">Day 4, Tuesday 26 January</p>
                <h3>Realign</h3>
                <p>
                  Gentle movement, time to reflect, and a closing circle where you choose what to take home. Departure
                  is after <i data-tbc="">time</i>.
                </p>
              </div>
              <svg viewBox="1200 0 400 240" aria-hidden="true">
                <circle cx="1385" cy="92" r="54" fill="#fffaf0" />
                <use href="#retreat-back" fill="#cf8486" />
                <use href="#retreat-front" fill="#5b3f50" />
              </svg>
            </li>
          </ol>
          <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
            <defs>
              <path
                id="retreat-back"
                d="M0 240V81L0 81L29 82L55 76L93 74L127 78L160 72L185 58L228 68L256 73L287 78L315 80L351 96L394 93L425 79L466 83L491 79L532 69L561 74L599 81L636 76L661 73L691 76L728 81L772 80L816 101L846 111L882 119L920 124L948 136L984 127L1010 118L1052 126L1096 125L1129 123L1162 125L1197 117L1223 110L1249 92L1280 94L1321 96L1355 95L1384 98L1421 113L1445 109L1472 105L1510 102L1549 99L1589 96L1620 89V240z"
              />
              <path
                id="retreat-front"
                d="M0 240V145L0 145L22 153L43 159L69 167L99 164L136 170L167 170L198 167L236 165L264 174L296 178L330 174L366 176L388 174L416 171L446 163L479 164L517 172L542 174L576 175L610 180L645 185L676 181L706 176L733 182L758 185L794 182L826 180L856 187L895 182L924 173L954 165L977 160L1013 155L1048 147L1085 149L1111 156L1141 154L1171 150L1206 150L1227 150L1255 151L1293 148L1317 154L1340 158L1376 162L1404 160L1425 160L1447 161L1469 161L1499 155L1534 149L1564 150L1586 151L1622 154V240zM6 123l3.5 9.6h-1.3l3.5 7.5h-1.6l4.0 9.1h-16.0l4.0 -9.1h-1.6l3.5 -7.5h-1.3zM38 126l4.6 12.7h-1.8l4.6 9.9h-2.1l5.3 12.0h-21.1l5.3 -12.0h-2.1l4.6 -9.9h-1.8zM98 137l3.9 10.9h-1.5l3.9 8.5h-1.8l4.6 10.3h-18.2l4.6 -10.3h-1.8l3.9 -8.5h-1.5zM122 134l4.8 13.3h-1.8l4.8 10.3h-2.2l5.5 12.5h-22.1l5.5 -12.5h-2.2l4.8 -10.3h-1.8zM146 135l4.9 13.5h-1.9l4.9 10.5h-2.3l5.6 12.8h-22.5l5.6 -12.8h-2.3l4.9 -10.5h-1.9zM164 150l2.8 7.9h-1.1l2.8 6.1h-1.3l3.3 7.4h-13.1l3.3 -7.4h-1.3l2.8 -6.1h-1.1zM182 150l2.6 7.3h-1.0l2.6 5.7h-1.2l3.1 6.9h-12.2l3.1 -6.9h-1.2l2.6 -5.7h-1.0zM282 137l5.6 15.6h-2.2l5.6 12.2h-2.6l6.5 14.8h-26.1l6.5 -14.8h-2.6l5.6 -12.2h-2.2zM296 153l3.5 9.8h-1.4l3.5 7.6h-1.6l4.1 9.3h-16.4l4.1 -9.3h-1.6l3.5 -7.6h-1.4zM320 151l3.5 9.6h-1.3l3.5 7.4h-1.6l4.0 9.0h-15.9l4.0 -9.0h-1.6l3.5 -7.4h-1.3zM380 131l6.2 17.2h-2.4l6.2 13.4h-2.9l7.2 16.3h-28.7l7.2 -16.3h-2.9l6.2 -13.4h-2.4zM412 141l4.3 11.9h-1.7l4.3 9.3h-2.0l5.0 11.3h-19.9l5.0 -11.3h-2.0l4.3 -9.3h-1.7zM472 124l5.6 15.6h-2.2l5.6 12.2h-2.6l6.5 14.8h-26.1l6.5 -14.8h-2.6l5.6 -12.2h-2.2zM486 135l4.3 12.0h-1.7l4.3 9.3h-2.0l5.0 11.3h-20.0l5.0 -11.3h-2.0l4.3 -9.3h-1.7zM510 135l4.9 13.6h-1.9l4.9 10.6h-2.3l5.7 12.9h-22.7l5.7 -12.9h-2.3l4.9 -10.6h-1.9zM570 152l3.1 8.7h-1.2l3.1 6.8h-1.5l3.6 8.2h-14.5l3.6 -8.2h-1.5l3.1 -6.8h-1.2zM630 148l4.9 13.6h-1.9l4.9 10.6h-2.3l5.7 12.8h-22.7l5.7 -12.8h-2.3l4.9 -10.6h-1.9zM730 141l5.8 15.9h-2.2l5.8 12.4h-2.7l6.6 15.1h-26.6l6.6 -15.1h-2.7l5.8 -12.4h-2.2zM744 151l4.5 12.5h-1.7l4.5 9.7h-2.1l5.2 11.8h-20.8l5.2 -11.8h-2.1l4.5 -9.7h-1.7zM844 147l5.3 14.7h-2.0l5.3 11.4h-2.4l6.1 13.9h-24.5l6.1 -13.9h-2.4l5.3 -11.4h-2.0zM876 149l5.0 14.0h-1.9l5.0 10.9h-2.3l5.8 13.2h-23.3l5.8 -13.2h-2.3l5.0 -10.9h-1.9zM894 162l2.8 7.8h-1.1l2.8 6.1h-1.3l3.3 7.4h-13.1l3.3 -7.4h-1.3l2.8 -6.1h-1.1zM994 120l5.4 14.8h-2.1l5.4 11.5h-2.5l6.2 14.0h-24.7l6.2 -14.0h-2.5l5.4 -11.5h-2.1zM1026 118l4.8 13.2h-1.8l4.8 10.2h-2.2l5.5 12.4h-21.9l5.5 -12.4h-2.2l4.8 -10.2h-1.8zM1126 129l3.7 10.2h-1.4l3.7 8.0h-1.7l4.3 9.7h-17.1l4.3 -9.7h-1.7l3.7 -8.0h-1.4zM1158 133l2.7 7.5h-1.0l2.7 5.8h-1.3l3.1 7.1h-12.5l3.1 -7.1h-1.3l2.7 -5.8h-1.0zM1176 109l5.8 15.9h-2.2l5.8 12.4h-2.7l6.6 15.0h-26.5l6.6 -15.0h-2.7l5.8 -12.4h-2.2zM1194 119l4.3 12.0h-1.7l4.3 9.3h-2.0l5.0 11.3h-19.9l5.0 -11.3h-2.0l4.3 -9.3h-1.7zM1212 113l5.2 14.4h-2.0l5.2 11.2h-2.4l6.0 13.6h-24.1l6.0 -13.6h-2.4l5.2 -11.2h-2.0zM1226 109l5.8 16.1h-2.2l5.8 12.5h-2.7l6.7 15.2h-26.8l6.7 -15.2h-2.7l5.8 -12.5h-2.2zM1240 114l5.2 14.4h-2.0l5.2 11.2h-2.4l6.0 13.6h-24.0l6.0 -13.6h-2.4l5.2 -11.2h-2.0zM1258 109l6.0 16.5h-2.3l6.0 12.8h-2.7l6.9 15.6h-27.5l6.9 -15.6h-2.7l6.0 -12.8h-2.3zM1318 126l4.0 11.2h-1.6l4.0 8.7h-1.9l4.7 10.6h-18.6l4.7 -10.6h-1.9l4.0 -8.7h-1.6zM1378 123l5.5 15.3h-2.1l5.5 11.9h-2.5l6.4 14.4h-25.5l6.4 -14.4h-2.5l5.5 -11.9h-2.1zM1392 131l4.2 11.7h-1.6l4.2 9.1h-1.9l4.9 11.0h-19.5l4.9 -11.0h-1.9l4.2 -9.1h-1.6zM1492 114l6.0 16.6h-2.3l6.0 12.9h-2.8l6.9 15.7h-27.7l6.9 -15.7h-2.8l6.0 -12.9h-2.3zM1524 109l5.8 16.1h-2.2l5.8 12.5h-2.7l6.7 15.2h-26.8l6.7 -15.2h-2.7l5.8 -12.5h-2.2z"
              />
            </defs>
          </svg>
        </section>

        <section className="band">
          <div className="wrap people">
            <h2>The people guiding your retreat</h2>
            <ul>
              <li>
                <div className="portrait">
                  <svg viewBox="0 0 160 170" aria-hidden="true">
                    <circle cx="80" cy="62" r="36" />
                    <path d="M10 170c0-44 30-62 70-62s70 18 70 62z" />
                  </svg>
                </div>
                <h3>
                  <i data-tbc="">Facilitator name</i>
                </h3>
                <p>
                  <i data-tbc="">Qualification, years of practice</i>
                </p>
                <p>Leads the self-discovery sessions.</p>
              </li>
              <li>
                <div className="portrait">
                  <svg viewBox="0 0 160 170" aria-hidden="true">
                    <circle cx="80" cy="62" r="36" />
                    <path d="M10 170c0-44 30-62 70-62s70 18 70 62z" />
                  </svg>
                </div>
                <h3>
                  <i data-tbc="">Facilitator name</i>
                </h3>
                <p>
                  <i data-tbc="">Qualification, years of practice</i>
                </p>
                <p>Leads yoga and movement.</p>
              </li>
              <li>
                <div className="portrait">
                  <svg viewBox="0 0 160 170" aria-hidden="true">
                    <circle cx="80" cy="62" r="36" />
                    <path d="M10 170c0-44 30-62 70-62s70 18 70 62z" />
                  </svg>
                </div>
                <h3>
                  <i data-tbc="">Facilitator name</i>
                </h3>
                <p>
                  <i data-tbc="">Qualification, years of practice</i>
                </p>
                <p>Explains the brain and body assessment.</p>
              </li>
            </ul>
          </div>
        </section>

        <section className="reset band" id="reset">
          <div className="wrap">
            <div className="reset-top">
              <h2>The retreat ends on Tuesday. The support carries on for three weeks.</h2>
              <p>
                The 21-Day Reset is AUMVEDA’s guided follow-up programme. It starts after the Mussoorie retreat, runs
                from home and is included in the price.
              </p>
            </div>
            <div className="weeks">
              <div>
                <ol start={1}>
                  <li><span>1</span></li>
                  <li><span>2</span></li>
                  <li><span>3</span></li>
                  <li><span>4</span></li>
                  <li><span>5</span></li>
                  <li><span>6</span></li>
                  <li><span>7</span></li>
                </ol>
                <p>Week 1</p>
              </div>
              <div>
                <ol start={8}>
                  <li><span>8</span></li>
                  <li><span>9</span></li>
                  <li><span>10</span></li>
                  <li><span>11</span></li>
                  <li><span>12</span></li>
                  <li><span>13</span></li>
                  <li><span>14</span></li>
                </ol>
                <p>Week 2</p>
              </div>
              <div>
                <ol start={15}>
                  <li><span>15</span></li>
                  <li><span>16</span></li>
                  <li><span>17</span></li>
                  <li><span>18</span></li>
                  <li><span>19</span></li>
                  <li><span>20</span></li>
                  <li><span>21</span></li>
                </ol>
                <p>Week 3</p>
              </div>
            </div>
            <ul className="gets">
              <li>A guided practice of 10 to 20 minutes each day</li>
              <li>One group session a week, three in all</li>
              <li>A private community of the people you met in Mussoorie</li>
              <li>A personal 30-day plan at the end</li>
            </ul>
          </div>
        </section>

        <section className="band" id="price">
          <div className="wrap price">
            <div>
              <h2>What the retreat price includes</h2>
              <ul className="tick">
                <li>
                  Three nights at <i data-tbc="">venue name</i>
                </li>
                <li>
                  <i data-tbc="">Meals included</i>
                </li>
                <li>All sessions and activities</li>
                <li>The 21-Day Reset</li>
                <li>
                  <i data-tbc="">Assessment and report, if included</i>
                </li>
              </ul>
              <p>
                Not included: <i data-tbc="">travel to Mussoorie, personal expenses</i>.
              </p>
            </div>
            <div>
              <table>
                <caption>Price per person</caption>
                <thead className="sr">
                  <tr>
                    <th scope="col">Room</th>
                    <th scope="col">Per person</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Shared room</th>
                    <td>
                      <i data-tbc="">₹ price</i>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Private room</th>
                    <td>
                      <i data-tbc="">₹ price</i>
                    </td>
                  </tr>
                </tbody>
              </table>
              <p className="terms">
                Reserve with <i data-tbc="">₹ deposit</i>. The balance is due by <i data-tbc="">date</i>.
              </p>
              <p>
                <a
                  className="btn btn-main"
                  data-whatsapp
                  href={whatsappHref}
                  onClick={() => handleWhatsAppClick('pricing')}
                  {...whatsappProps}
                >
                  Enquire on WhatsApp
                </a>
              </p>
            </div>
          </div>
        </section>

        <section className="safe band dark">
          <div className="wrap">
            <h2>You choose how far you go</h2>
            <ul className="tick">
              <li>Sharing in a group is always voluntary.</li>
              <li>You can sit out any session, including the ice bath and guided hypnosis.</li>
              <li>We ask about health conditions before physical or intensive activities.</li>
              <li>The retreat is for wellbeing and learning. It does not replace medical or psychological care.</li>
            </ul>
          </div>
        </section>

        <section className="band" id="questions">
          <div className="wrap faq">
            <aside>
              <h2>Questions before you book</h2>
              <p>Anything else? Ask in the enquiry form and a person will answer.</p>
            </aside>
            <div>
              <details open>
                <summary>
                  <h3>How much does the Mussoorie retreat cost?</h3>
                </summary>
                <p>
                  The price starts at <i data-tbc="">₹ price</i> per person in a shared room and{' '}
                  <i data-tbc="">₹ price</i> in a private room. It covers three nights at{' '}
                  <i data-tbc="">venue name</i>, <i data-tbc="">meals</i>, all sessions and the 21-Day Reset. You
                  reserve a place with <i data-tbc="">₹ deposit</i>. Travel to Mussoorie is{' '}
                  <i data-tbc="">not included</i>.
                </p>
              </details>
              <details>
                <summary>
                  <h3>Can I come to the retreat alone?</h3>
                </summary>
                <p>
                  Yes. The retreat is open to solo guests, friends and couples. The first evening is built around
                  meeting people, with an opening circle, a blindfold activity, dinner and live music.{' '}
                  <i data-tbc="">How shared rooms are paired for solo guests</i>.
                </p>
              </details>
              <details>
                <summary>
                  <h3>Do I need experience with yoga or meditation?</h3>
                </summary>
                <p>
                  No. The yoga, breathwork and meditation sessions suit beginners. You can sit out any session, and we
                  ask about health conditions before physical or intensive activities.
                </p>
              </details>
              <details>
                <summary>
                  <h3>How cold is Mussoorie in January?</h3>
                </summary>
                <p>
                  Mussoorie is cold in January.{' '}
                  <a href="https://en.climate-data.org/asia/india/uttarakhand/mussoorie-24772/">
                    Temperatures average
                  </a>{' '}
                  about 0.5°C at night and 13°C by day, with some rain or snow possible. Pack thermals, a heavy jacket
                  and shoes with grip.
                </p>
              </details>
              <details>
                <summary>
                  <h3>How do I reach Mussoorie from Delhi or Dehradun?</h3>
                </summary>
                <p>
                  Travel to Dehradun by air, rail or road, then drive up to Mussoorie. Jolly Grant Airport is about 57 km
                  away and the drive takes close to two hours. Dehradun railway station is about 35 km away. Allow extra
                  time on a holiday weekend. <i data-tbc="">Pickup details</i>.
                </p>
              </details>
              <details>
                <summary>
                  <h3>Is this a religious or spiritual retreat?</h3>
                </summary>
                <p>No. It draws on psychology, movement and mind-body practices, and it asks for no particular belief.</p>
              </details>
              <details>
                <summary>
                  <h3>What if I have to cancel?</h3>
                </summary>
                <p>
                  <i data-tbc="">Refund policy</i>.
                </p>
              </details>
              <details>
                <summary>
                  <h3>What if the retreat does not go ahead?</h3>
                </summary>
                <p>
                  <i data-tbc="">Refund terms if the retreat is called off</i>.
                </p>
              </details>
            </div>
          </div>
        </section>

        <div className="join-hills" aria-hidden="true">
          <svg viewBox="0 125 1600 285">
            <path
              fill="#cbb6c6"
              d="M0 420V207L0 207L24 216L57 217L79 208L102 217L135 230L174 249L207 241L231 236L261 239L286 230L307 217L336 208L367 213L397 221L426 216L465 232L501 245L527 237L554 224L588 227L625 238L663 240L684 234L721 252L760 249L782 236L817 211L840 206L878 193L901 172L924 162L960 172L991 178L1015 172L1038 163L1062 160L1086 161L1125 159L1151 153L1176 157L1212 185L1235 197L1260 190L1295 197L1321 202L1344 205L1369 191L1397 177L1435 184L1467 193L1491 182L1528 191L1554 195L1588 202L1613 190V420z"
            />
            <path
              fill="#2a1f1d"
              d="M0 420V336L0 336L35 320L62 317L91 310L115 298L153 298L187 309L219 304L258 299L296 302L339 297L379 294L414 309L444 314L478 316L514 314L550 313L578 303L618 289L644 291L669 297L705 299L735 296L765 304L804 308L833 298L873 305L914 317L949 327L985 341L1012 356L1037 357L1061 356L1099 351L1139 353L1174 347L1213 338L1257 348L1285 343L1318 332L1361 332L1389 323L1423 313L1458 319L1487 328L1530 334L1560 335L1601 341V420zM10 303l3.9 10.9h-1.5l3.9 8.5h-1.8l4.6 10.3h-18.2l4.6 -10.3h-1.8l3.9 -8.5h-1.5zM41 296l3.2 8.9h-1.2l3.2 7.0h-1.5l3.7 8.4h-14.9l3.7 -8.4h-1.5l3.2 -7.0h-1.2zM72 277l5.3 14.7h-2.0l5.3 11.4h-2.4l6.1 13.9h-24.5l6.1 -13.9h-2.4l5.3 -11.4h-2.0zM103 283l2.9 8.0h-1.1l2.9 6.2h-1.3l3.3 7.6h-13.4l3.3 -7.6h-1.3l2.9 -6.2h-1.1zM134 264l4.8 13.4h-1.9l4.8 10.4h-2.2l5.6 12.6h-22.3l5.6 -12.6h-2.2l4.8 -10.4h-1.9zM165 272l4.1 11.4h-1.6l4.1 8.9h-1.9l4.8 10.8h-19.0l4.8 -10.8h-1.9l4.1 -8.9h-1.6zM196 287l2.8 7.9h-1.1l2.8 6.1h-1.3l3.3 7.4h-13.1l3.3 -7.4h-1.3l2.8 -6.1h-1.1zM227 269l4.7 13.0h-1.8l4.7 10.1h-2.2l5.4 12.3h-21.7l5.4 -12.3h-2.2l4.7 -10.1h-1.8zM258 279l2.8 7.6h-1.1l2.8 5.9h-1.3l3.2 7.2h-12.7l3.2 -7.2h-1.3l2.8 -5.9h-1.1zM289 270l4.4 12.2h-1.7l4.4 9.5h-2.0l5.1 11.5h-20.3l5.1 -11.5h-2.0l4.4 -9.5h-1.7zM320 279l2.9 8.0h-1.1l2.9 6.2h-1.3l3.3 7.6h-13.3l3.3 -7.6h-1.3l2.9 -6.2h-1.1zM351 275l3.0 8.2h-1.1l3.0 6.4h-1.4l3.4 7.8h-13.7l3.4 -7.8h-1.4l3.0 -6.4h-1.1zM382 264l4.4 12.1h-1.7l4.4 9.4h-2.0l5.0 11.4h-20.2l5.0 -11.4h-2.0l4.4 -9.4h-1.7zM413 266l6.0 16.7h-2.3l6.0 13.0h-2.8l7.0 15.8h-27.9l7.0 -15.8h-2.8l6.0 -13.0h-2.3zM444 292l3.1 8.6h-1.2l3.1 6.7h-1.4l3.6 8.1h-14.4l3.6 -8.1h-1.4l3.1 -6.7h-1.2zM475 291l3.5 9.8h-1.4l3.5 7.6h-1.6l4.1 9.2h-16.3l4.1 -9.2h-1.6l3.5 -7.6h-1.4zM506 278l5.2 14.4h-2.0l5.2 11.2h-2.4l6.0 13.6h-24.0l6.0 -13.6h-2.4l5.2 -11.2h-2.0zM537 267l6.5 18.1h-2.5l6.5 14.1h-3.0l7.5 17.1h-30.2l7.5 -17.1h-3.0l6.5 -14.1h-2.5zM568 271l5.0 13.8h-1.9l5.0 10.8h-2.3l5.8 13.1h-23.1l5.8 -13.1h-2.3l5.0 -10.8h-1.9zM599 266l4.3 11.8h-1.6l4.3 9.2h-2.0l4.9 11.1h-19.6l4.9 -11.1h-2.0l4.3 -9.2h-1.6zM630 243l6.7 18.4h-2.6l6.7 14.3h-3.1l7.7 17.4h-30.7l7.7 -17.4h-3.1l6.7 -14.3h-2.6zM661 275l2.8 7.7h-1.1l2.8 6.0h-1.3l3.2 7.3h-12.9l3.2 -7.3h-1.3l2.8 -6.0h-1.1zM692 254l6.2 17.1h-2.4l6.2 13.3h-2.8l7.1 16.1h-28.5l7.1 -16.1h-2.8l6.2 -13.3h-2.4zM723 270l3.8 10.5h-1.5l3.8 8.2h-1.8l4.4 10.0h-17.6l4.4 -10.0h-1.8l3.8 -8.2h-1.5zM754 278l3.2 8.9h-1.2l3.2 6.9h-1.5l3.7 8.4h-14.8l3.7 -8.4h-1.5l3.2 -6.9h-1.2zM785 284l3.1 8.6h-1.2l3.1 6.7h-1.4l3.6 8.1h-14.3l3.6 -8.1h-1.4l3.1 -6.7h-1.2zM816 276l3.9 10.8h-1.5l3.9 8.4h-1.8l4.5 10.2h-17.9l4.5 -10.2h-1.8l3.9 -8.4h-1.5zM847 258l6.0 16.6h-2.3l6.0 12.9h-2.8l6.9 15.7h-27.7l6.9 -15.7h-2.8l6.0 -12.9h-2.3zM878 283l3.4 9.3h-1.3l3.4 7.2h-1.5l3.9 8.8h-15.5l3.9 -8.8h-1.5l3.4 -7.2h-1.3zM909 280l5.0 13.9h-1.9l5.0 10.8h-2.3l5.8 13.1h-23.2l5.8 -13.1h-2.3l5.0 -10.8h-1.9zM940 287l5.3 14.6h-2.0l5.3 11.3h-2.4l6.1 13.8h-24.3l6.1 -13.8h-2.4l5.3 -11.3h-2.0zM971 306l4.1 11.5h-1.6l4.1 8.9h-1.9l4.8 10.9h-19.2l4.8 -10.9h-1.9l4.1 -8.9h-1.6zM1002 316l4.9 13.5h-1.9l4.9 10.5h-2.3l5.6 12.8h-22.5l5.6 -12.8h-2.3l4.9 -10.5h-1.9zM1033 337l2.9 7.9h-1.1l2.9 6.2h-1.3l3.3 7.5h-13.2l3.3 -7.5h-1.3l2.9 -6.2h-1.1zM1064 335l2.8 7.9h-1.1l2.8 6.1h-1.3l3.3 7.4h-13.1l3.3 -7.4h-1.3l2.8 -6.1h-1.1zM1095 327l3.5 9.6h-1.3l3.5 7.4h-1.6l4.0 9.0h-16.0l4.0 -9.0h-1.6l3.5 -7.4h-1.3zM1126 314l5.4 15.0h-2.1l5.4 11.7h-2.5l6.3 14.2h-25.1l6.3 -14.2h-2.5l5.4 -11.7h-2.1zM1157 319l4.4 12.1h-1.7l4.4 9.4h-2.0l5.1 11.5h-20.2l5.1 -11.5h-2.0l4.4 -9.4h-1.7zM1188 316l3.9 10.8h-1.5l3.9 8.4h-1.8l4.5 10.2h-18.0l4.5 -10.2h-1.8l3.9 -8.4h-1.5zM1219 304l5.0 13.9h-1.9l5.0 10.8h-2.3l5.8 13.2h-23.2l5.8 -13.2h-2.3l5.0 -10.8h-1.9zM1250 315l4.5 12.4h-1.7l4.5 9.7h-2.1l5.2 11.7h-20.7l5.2 -11.7h-2.1l4.5 -9.7h-1.7zM1281 316l3.8 10.7h-1.5l3.8 8.3h-1.8l4.4 10.1h-17.8l4.4 -10.1h-1.8l3.8 -8.3h-1.5zM1312 292l5.9 16.4h-2.3l5.9 12.7h-2.7l6.8 15.4h-27.3l6.8 -15.4h-2.7l5.9 -12.7h-2.3zM1343 293l5.5 15.3h-2.1l5.5 11.9h-2.5l6.4 14.4h-25.4l6.4 -14.4h-2.5l5.5 -11.9h-2.1zM1374 302l3.6 10.0h-1.4l3.6 7.8h-1.7l4.2 9.5h-16.7l4.2 -9.5h-1.7l3.6 -7.8h-1.4zM1405 283l5.0 13.8h-1.9l5.0 10.7h-2.3l5.8 13.0h-23.0l5.8 -13.0h-2.3l5.0 -10.7h-1.9zM1436 281l4.8 13.3h-1.8l4.8 10.3h-2.2l5.5 12.5h-22.1l5.5 -12.5h-2.2l4.8 -10.3h-1.8zM1467 277l6.2 17.3h-2.4l6.2 13.4h-2.9l7.2 16.3h-28.8l7.2 -16.3h-2.9l6.2 -13.4h-2.4zM1498 289l5.6 15.6h-2.2l5.6 12.1h-2.6l6.5 14.7h-26.0l6.5 -14.7h-2.6l5.6 -12.1h-2.2zM1529 307l3.8 10.5h-1.5l3.8 8.2h-1.8l4.4 9.9h-17.5l4.4 -9.9h-1.8l3.8 -8.2h-1.5zM1560 288l6.7 18.5h-2.6l6.7 14.4h-3.1l7.7 17.5h-30.8l7.7 -17.5h-3.1l6.7 -14.4h-2.6zM1591 318l3.1 8.6h-1.2l3.1 6.7h-1.4l3.6 8.1h-14.3l3.6 -8.1h-1.4l3.1 -6.7h-1.2z"
            />
          </svg>
        </div>

        <section className="join dark" id="enquire" ref={enquireRef}>
          <div className="wrap">
            <div className="intro">
              <h2>Tell us a little about you</h2>
              <p>The Mussoorie wellness retreat runs from 23 to 26 January 2027, with places for up to 30 people.</p>
              <p>
                We will reply on WhatsApp within <i data-tbc="">one working day</i> with the full schedule, room options
                and answers to your questions.
              </p>
            </div>
            <form id="form" noValidate onSubmit={handleSubmit}>
              <div>
                <label htmlFor="name">Name</label>
                <input
                  ref={nameRef}
                  id="name"
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={80}
                  value={name}
                  aria-describedby="name-e"
                  aria-invalid={touchedInvalid.name ? 'true' : undefined}
                  onChange={(e) => {
                    const v = e.target.value
                    setName(v)
                    if (touchedInvalid.name) runCheck('name', { name: v })
                  }}
                  onBlur={() => runCheck('name')}
                />
                <p className="err" id="name-e">
                  {errors.name}
                </p>
              </div>
              <div>
                <label htmlFor="phone">WhatsApp number</label>
                <input
                  ref={phoneRef}
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  maxLength={20}
                  placeholder="98765 43210"
                  value={phone}
                  aria-describedby="phone-e"
                  aria-invalid={touchedInvalid.phone ? 'true' : undefined}
                  onChange={(e) => {
                    const v = e.target.value
                    setPhone(v)
                    if (touchedInvalid.phone) runCheck('phone', { phone: v })
                  }}
                  onBlur={() => runCheck('phone')}
                />
                <p className="err" id="phone-e">
                  {errors.phone}
                </p>
              </div>
              <div>
                <label htmlFor="email">
                  Email <span className="opt">(optional)</span>
                </label>
                <input
                  ref={emailRef}
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={120}
                  value={email}
                  aria-describedby="email-e"
                  aria-invalid={touchedInvalid.email ? 'true' : undefined}
                  onChange={(e) => {
                    const v = e.target.value
                    setEmail(v)
                    if (touchedInvalid.email) runCheck('email', { email: v })
                  }}
                  onBlur={() => runCheck('email')}
                />
                <p className="err" id="email-e">
                  {errors.email}
                </p>
              </div>
              <div>
                <label htmlFor="city">
                  City <span className="opt">(optional)</span>
                </label>
                <input
                  id="city"
                  name="city"
                  autoComplete="address-level2"
                  maxLength={80}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <fieldset className="full">
                <legend>Who is coming?</legend>
                <div className="picks">
                  <label>
                    <input
                      type="radio"
                      name="party"
                      value="solo"
                      checked={party === 'solo'}
                      onChange={() => setParty('solo')}
                    />
                    <span>Just me</span>
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="party"
                      value="friend"
                      checked={party === 'friend'}
                      onChange={() => setParty('friend')}
                    />
                    <span>Me and a friend</span>
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="party"
                      value="couple"
                      checked={party === 'couple'}
                      onChange={() => setParty('couple')}
                    />
                    <span>We are a couple</span>
                  </label>
                </div>
              </fieldset>
              <div className="full">
                <label htmlFor="room">Room preference</label>
                <select
                  id="room"
                  name="room"
                  value={room}
                  onChange={(e) => setRoom(e.target.value as 'undecided' | 'shared' | 'private')}
                >
                  <option value="undecided">Not sure yet</option>
                  <option value="shared">Shared room</option>
                  <option value="private">Private room</option>
                </select>
              </div>
              <div className="full">
                <label className="consent" htmlFor="consent">
                  <input
                    ref={consentRef}
                    id="consent"
                    name="consent"
                    type="checkbox"
                    required
                    checked={consent}
                    aria-describedby="consent-e"
                    onChange={(e) => {
                      const v = e.target.checked
                      setConsent(v)
                      runCheck('consent', { consent: v })
                    }}
                  />
                  <span>AUMVEDA may message me on WhatsApp about this retreat.</span>
                </label>
                <p className="err" id="consent-e">
                  {errors.consent}
                </p>
              </div>
              <div className="trap" aria-hidden="true">
                <label htmlFor="website">Leave this empty</label>
                <input
                  id="website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
              <button className="btn btn-main full" type="submit" aria-disabled={sending ? 'true' : undefined}>
                {sending ? 'Sending…' : 'Send my enquiry'}
              </button>
              <p
                ref={statusRef}
                className={`status full${status.kind ? ` ${status.kind}` : ''}`}
                id="status"
                role="status"
                tabIndex={-1}
              >
                {status.text}
              </p>
            </form>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <span className="brand">AUMVEDA</span>
          <p>Move, discover, release, connect, celebrate.</p>
        </div>
      </footer>

      <div className={`bar${barAway ? ' away' : ''}`} id="bar">
        <a
          className="btn btn-main"
          data-whatsapp
          href={whatsappHref}
          onClick={() => handleWhatsAppClick('sticky_bar')}
          {...whatsappProps}
        >
          Enquire on WhatsApp
        </a>
      </div>
    </div>
  )
}
