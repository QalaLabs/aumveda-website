import {
  computeVedicChart,
  NAKSHATRAS,
  VEDIC_SIGNS,
  type VedicChartResult,
  type PlanetPlacement,
} from './vedicEngine'

export const SIGN_SYMBOLS: Record<string, string> = {
  Aries: '♈',
  Taurus: '♉',
  Gemini: '♊',
  Cancer: '♋',
  Leo: '♌',
  Virgo: '♍',
  Libra: '♎',
  Scorpio: '♏',
  Sagittarius: '♐',
  Capricorn: '♑',
  Aquarius: '♒',
  Pisces: '♓',
}

export const PLANET_SHORT: Record<string, string> = {
  Sun: 'Su',
  Moon: 'Mo',
  Mars: 'Ma',
  Mercury: 'Me',
  Jupiter: 'Ju',
  Venus: 'Ve',
  Saturn: 'Sa',
  Rahu: 'Ra',
  Ketu: 'Ke',
}

export const PLANET_DISPLAY: Record<string, string> = {
  Sun: 'Sun ☀️',
  Moon: 'Moon 🌙',
  Mars: 'Mars ♂',
  Mercury: 'Mercury ☿',
  Jupiter: 'Jupiter ♃',
  Venus: 'Venus ♀',
  Saturn: 'Saturn ♄',
  Rahu: 'Rahu ☊',
  Ketu: 'Ketu ☋',
}

const CITY_COORDS: Record<string, { lat: number; lng: number; label: string }> = {
  delhi: { lat: 28.6139, lng: 77.209, label: 'New Delhi, IN' },
  'new delhi': { lat: 28.6139, lng: 77.209, label: 'New Delhi, IN' },
  mumbai: { lat: 19.076, lng: 72.8777, label: 'Mumbai, IN' },
  bombay: { lat: 19.076, lng: 72.8777, label: 'Mumbai, IN' },
  bengaluru: { lat: 12.9716, lng: 77.5946, label: 'Bengaluru, IN' },
  bangalore: { lat: 12.9716, lng: 77.5946, label: 'Bengaluru, IN' },
  hyderabad: { lat: 17.385, lng: 78.4867, label: 'Hyderabad, IN' },
  chennai: { lat: 13.0827, lng: 80.2707, label: 'Chennai, IN' },
  kolkata: { lat: 22.5726, lng: 88.3639, label: 'Kolkata, IN' },
  pune: { lat: 18.5204, lng: 73.8567, label: 'Pune, IN' },
  ahmedabad: { lat: 23.0225, lng: 72.5714, label: 'Ahmedabad, IN' },
  jaipur: { lat: 26.9124, lng: 75.7873, label: 'Jaipur, IN' },
  lucknow: { lat: 26.8467, lng: 80.9462, label: 'Lucknow, IN' },
  chandigarh: { lat: 30.7333, lng: 76.7794, label: 'Chandigarh, IN' },
  mussoorie: { lat: 30.4598, lng: 78.0644, label: 'Mussoorie, IN' },
  dehradun: { lat: 30.3165, lng: 78.0322, label: 'Dehradun, IN' },
  surat: { lat: 21.1702, lng: 72.8311, label: 'Surat, IN' },
  indore: { lat: 22.7196, lng: 75.8577, label: 'Indore, IN' },
  kochi: { lat: 9.9312, lng: 76.2673, label: 'Kochi, IN' },
  varanasi: { lat: 25.3176, lng: 82.9739, label: 'Varanasi, IN' },
  noida: { lat: 28.5355, lng: 77.391, label: 'Noida, IN' },
  gurgaon: { lat: 28.4595, lng: 77.0266, label: 'Gurugram, IN' },
  gurugram: { lat: 28.4595, lng: 77.0266, label: 'Gurugram, IN' },
  london: { lat: 51.5072, lng: -0.1276, label: 'London, UK' },
  'new york': { lat: 40.7128, lng: -74.006, label: 'New York, US' },
  dubai: { lat: 25.2048, lng: 55.2708, label: 'Dubai, UAE' },
  singapore: { lat: 1.3521, lng: 103.8198, label: 'Singapore, SG' },
}

export function resolveCityCoords(city: string): { lat: number; lng: number; label: string } {
  const key = city.trim().toLowerCase()
  if (CITY_COORDS[key]) return CITY_COORDS[key]
  for (const [k, v] of Object.entries(CITY_COORDS)) {
    if (key.includes(k)) return v
  }
  return { lat: 28.6139, lng: 77.209, label: city.trim() || 'New Delhi, IN' }
}

/** Detect classical Vedic Yogas from real planetary placements */
export function detectYogas(planets: PlanetPlacement[]): { name: string; desc: string }[] {
  const byName = Object.fromEntries(planets.map((p) => [p.name, p]))
  const yogas: { name: string; desc: string }[] = []

  const sun = byName['Sun']
  const moon = byName['Moon']
  const mars = byName['Mars']
  const mercury = byName['Mercury']
  const jupiter = byName['Jupiter']
  const venus = byName['Venus']
  const saturn = byName['Saturn']

  if (sun && mercury && sun.house === mercury.house) {
    yogas.push({
      name: 'Budha-Aditya Yoga',
      desc: `Sun & Mercury conjunct in House ${sun.house} (${sun.sign}) — sharp intellect, communication, and leadership.`,
    })
  }

  if (moon && jupiter) {
    const diff = ((jupiter.house - moon.house + 12) % 12) + 1
    if ([1, 4, 7, 10].includes(diff)) {
      yogas.push({
        name: 'Gajakesari Yoga',
        desc: `Jupiter in Kendra (House ${diff} from Moon) — wisdom, resilience, and protective grace.`,
      })
    }
  }

  if (moon && mars && moon.house === mars.house) {
    yogas.push({
      name: 'Chandra-Mangala Yoga',
      desc: `Moon & Mars conjunct in House ${moon.house} — emotional drive, courage, and financial initiative.`,
    })
  }

  const kendras = [1, 4, 7, 10]
  if (jupiter && kendras.includes(jupiter.house) && ['Sagittarius', 'Pisces', 'Cancer'].includes(jupiter.sign)) {
    yogas.push({
      name: 'Hamsa Mahapurusha Yoga',
      desc: `Jupiter dignified in Kendra House ${jupiter.house} (${jupiter.sign}) — spiritual depth and ethical authority.`,
    })
  }
  if (venus && kendras.includes(venus.house) && ['Taurus', 'Libra', 'Pisces'].includes(venus.sign)) {
    yogas.push({
      name: 'Malavya Mahapurusha Yoga',
      desc: `Venus dignified in Kendra House ${venus.house} (${venus.sign}) — grace, sensory harmony, and abundance.`,
    })
  }
  if (mars && kendras.includes(mars.house) && ['Aries', 'Scorpio', 'Capricorn'].includes(mars.sign)) {
    yogas.push({
      name: 'Ruchaka Mahapurusha Yoga',
      desc: `Mars dignified in Kendra House ${mars.house} (${mars.sign}) — vitality, willpower, and decisive action.`,
    })
  }
  if (saturn && kendras.includes(saturn.house) && ['Capricorn', 'Aquarius', 'Libra'].includes(saturn.sign)) {
    yogas.push({
      name: 'Shasha Mahapurusha Yoga',
      desc: `Saturn dignified in Kendra House ${saturn.house} (${saturn.sign}) — discipline, endurance, and karmic mastery.`,
    })
  }

  return yogas
}

export interface DoshaReport {
  mangalDosha: {
    present: boolean
    severity: 'None' | 'Mild / Cancelled' | 'Present'
    house: number
    sign: string
    summary: string
    remedy: string
  }
  kaalSarpDosha: {
    present: boolean
    type: string | null
    summary: string
    remedy: string
  }
  sadeSati: {
    active: boolean
    phase: string
    transitSaturnSign: string
    moonSign: string
    summary: string
    remedy: string
  }
  pitraDosha: {
    present: boolean
    summary: string
  }
}

const KAAL_SARP_TYPES = [
  'Anant',
  'Kulik',
  'Vasuki',
  'Shankhpal',
  'Padam',
  'Mahapadam',
  'Takshak',
  'Karkotak',
  'Shankhchood',
  'Ghatak',
  'Vishdhar',
  'Sheshnag',
]

export function checkDoshas(chart: VedicChartResult): DoshaReport {
  const byName = Object.fromEntries(chart.planets.map((p) => [p.name, p]))
  const mars = byName['Mars']
  const rahu = byName['Rahu']
  const ketu = byName['Ketu']
  const sun = byName['Sun']
  const moon = byName['Moon']
  const jupiter = byName['Jupiter']

  // 1. Mangal Dosha
  const manglikHouses = [1, 2, 4, 7, 8, 12]
  const isManglikHouse = manglikHouses.includes(mars.house)
  const isCancelled =
    ['Aries', 'Scorpio', 'Capricorn'].includes(mars.sign) ||
    (jupiter && jupiter.house === mars.house)
  let mangalSeverity: DoshaReport['mangalDosha']['severity'] = 'None'
  if (isManglikHouse) {
    mangalSeverity = isCancelled ? 'Mild / Cancelled' : 'Present'
  }

  // 2. Kaal Sarp Dosha
  const classical = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].map(
    (n) => byName[n].longitude
  )
  const rLon = rahu.longitude
  const kLon = ketu.longitude
  const inArc = (lon: number, start: number, end: number) => {
    const s = (lon - start + 360) % 360
    const span = (end - start + 360) % 360
    return s <= span
  }
  const allRahuToKetu = classical.every((lon) => inArc(lon, rLon, kLon))
  const allKetuToRahu = classical.every((lon) => inArc(lon, kLon, rLon))
  const hasKaalSarp = allRahuToKetu || allKetuToRahu
  const ksType = hasKaalSarp ? `${KAAL_SARP_TYPES[(rahu.house - 1) % 12]} Kaal Sarp` : null

  // 3. Sade Sati (using current Saturn sidereal transit)
  const todayStr = new Date().toISOString().split('T')[0]
  const currentSky = computeVedicChart({ dob: todayStr, timeOfBirth: '12:00' })
  const transitSaturn = currentSky.planets.find((p) => p.name === 'Saturn')!
  const satIdx = VEDIC_SIGNS.indexOf(transitSaturn.sign as (typeof VEDIC_SIGNS)[number])
  const moonIdx = VEDIC_SIGNS.indexOf(chart.moonSign as (typeof VEDIC_SIGNS)[number])
  const rel = (satIdx - moonIdx + 12) % 12 // 11 = 12th from Moon (Rising), 0 = 1st (Peak), 1 = 2nd (Setting)

  let sadeSatiActive = false
  let phase = 'Not Active'
  if (rel === 11) {
    sadeSatiActive = true
    phase = '1st Phase (Rising — 12th from Moon)'
  } else if (rel === 0) {
    sadeSatiActive = true
    phase = '2nd Phase (Peak — Over Natal Moon)'
  } else if (rel === 1) {
    sadeSatiActive = true
    phase = '3rd Phase (Setting — 2nd from Moon)'
  } else if (rel === 3 || rel === 7) {
    phase = rel === 3 ? 'Kantaka Shani (4th from Moon)' : 'Ashtama Shani (8th from Moon)'
  }

  // 4. Pitra Dosha indicators
  const pitraPresent =
    sun.house === rahu.house ||
    sun.house === ketu.house ||
    moon.house === rahu.house ||
    moon.house === ketu.house ||
    [9].includes(rahu.house)

  return {
    mangalDosha: {
      present: isManglikHouse && !isCancelled,
      severity: mangalSeverity,
      house: mars.house,
      sign: mars.sign,
      summary:
        mangalSeverity === 'None'
          ? `Mars is placed in House ${mars.house} (${mars.sign}), outside the Manglik houses (1, 2, 4, 7, 8, 12).`
          : mangalSeverity === 'Mild / Cancelled'
            ? `Mars is in House ${mars.house} (${mars.sign}), which triggers a Manglik placement, but dignity or benefic conjunction softens/cancels its intensity.`
            : `Mars is placed in House ${mars.house} (${mars.sign}), indicating Mangal Dosha — heightened passion, drive, and need for conscious relationship pacing.`,
      remedy:
        'Channel Martian energy through somatic breathwork, Tuesday grounding rituals, and matching with a compatible chart.',
    },
    kaalSarpDosha: {
      present: hasKaalSarp,
      type: ksType,
      summary: hasKaalSarp
        ? `All seven classical planets fall between Rahu (House ${rahu.house}) and Ketu (House ${ketu.house}), forming ${ksType} Yoga.`
        : `Planets are distributed on both sides of the Rahu–Ketu axis (Houses ${rahu.house} & ${ketu.house}), so Kaal Sarp Dosha is not formed.`,
      remedy:
        'Regular meditation, Pranayama (alternate nostril breathing), and Rahu–Ketu balance practices help harmonize nodal intensity.',
    },
    sadeSati: {
      active: sadeSatiActive,
      phase,
      transitSaturnSign: transitSaturn.sign,
      moonSign: chart.moonSign,
      summary: sadeSatiActive
        ? `Transit Saturn is in ${transitSaturn.sign}, placing you in ${phase} relative to your natal Moon in ${chart.moonSign}.`
        : `Transit Saturn is in ${transitSaturn.sign} (${phase}) relative to your natal Moon in ${chart.moonSign}.`,
      remedy:
        'Saturn rewards nervous-system discipline, structured sleep, service, and patience during transit cycles.',
    },
    pitraDosha: {
      present: pitraPresent,
      summary: pitraPresent
        ? 'Sun/Moon–Node conjunction or 9th-house nodal placement suggests ancestral/karmic patterns worth honoring.'
        : 'No primary Sun/Moon–Rahu/Ketu Pitra Dosha conjunction detected.',
    },
  }
}

// ============================================================================
// Ashtakoota Gun Milan (36-Point Vedic Compatibility)
// ============================================================================

const SIGN_LORD: Record<string, string> = {
  Aries: 'Mars',
  Taurus: 'Venus',
  Gemini: 'Mercury',
  Cancer: 'Moon',
  Leo: 'Sun',
  Virgo: 'Mercury',
  Libra: 'Venus',
  Scorpio: 'Mars',
  Sagittarius: 'Jupiter',
  Capricorn: 'Saturn',
  Aquarius: 'Saturn',
  Pisces: 'Jupiter',
}

// Varna by sign index (0=Aries): 3=Brahmin (water), 2=Kshatriya (fire), 1=Vaishya (earth), 0=Shudra (air)
const SIGN_VARNA = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3]
// Vashya group: 0=Chatushpada, 1=Manava, 2=Jalachara, 3=Vanachara, 4=Keeta
const SIGN_VASHYA = [0, 0, 1, 2, 3, 1, 1, 4, 1, 2, 1, 2]
// Planetary friendship (Naisargika Maitri): 1=Friend, 0=Neutral, -1=Enemy
const PLANET_FRIENDS: Record<string, { friends: string[]; enemies: string[] }> = {
  Sun: { friends: ['Moon', 'Mars', 'Jupiter'], enemies: ['Venus', 'Saturn'] },
  Moon: { friends: ['Sun', 'Mercury'], enemies: [] },
  Mars: { friends: ['Sun', 'Moon', 'Jupiter'], enemies: ['Mercury'] },
  Mercury: { friends: ['Sun', 'Venus'], enemies: ['Moon'] },
  Jupiter: { friends: ['Sun', 'Moon', 'Mars'], enemies: ['Mercury', 'Venus'] },
  Venus: { friends: ['Mercury', 'Saturn'], enemies: ['Sun', 'Moon'] },
  Saturn: { friends: ['Mercury', 'Venus'], enemies: ['Sun', 'Moon', 'Mars'] },
}

// Nakshatra (0..26) Gana: 0=Deva, 1=Manushya, 2=Rakshasa
const NAK_GANA = [
  0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0,
]
// Nakshatra (0..26) Nadi: 0=Adi, 1=Madhya, 2=Antya
const NAK_NADI = [
  0, 1, 2, 2, 1, 0, 0, 1, 2, 0, 1, 2, 2, 1, 0, 0, 1, 2, 0, 1, 2, 2, 1, 0, 0, 1, 2,
]
// Nakshatra (0..26) Yoni animal index (0..13)
const NAK_YONI = [
  0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1,
]
const YONI_ENEMIES: [number, number][] = [
  [0, 8], // Horse - Buffalo
  [1, 13], // Elephant - Lion
  [2, 11], // Sheep - Monkey
  [3, 12], // Serpent - Mongoose
  [4, 10], // Dog - Deer
  [5, 6], // Cat - Rat
  [7, 9], // Cow - Tiger
]

export interface KootaScore {
  name: string
  max: number
  score: number
  meaning: string
}

export interface GunMilanResult {
  total: number
  max: 36
  percentage: number
  verdict: string
  kootas: KootaScore[]
  nadiDosha: boolean
  bhakootDosha: boolean
}

export function computeGunMilan(chartA: VedicChartResult, chartB: VedicChartResult): GunMilanResult {
  const signA = VEDIC_SIGNS.indexOf(chartA.moonSign as (typeof VEDIC_SIGNS)[number])
  const signB = VEDIC_SIGNS.indexOf(chartB.moonSign as (typeof VEDIC_SIGNS)[number])
  const nakA = NAKSHATRAS.findIndex((n) => n.name === chartA.nakshatra)
  const nakB = NAKSHATRAS.findIndex((n) => n.name === chartB.nakshatra)

  // 1. Varna (1)
  const varna = SIGN_VARNA[signA] >= SIGN_VARNA[signB] ? 1 : 0

  // 2. Vashya (2)
  const vA = SIGN_VASHYA[signA]
  const vB = SIGN_VASHYA[signB]
  const vashya = vA === vB ? 2 : Math.abs(vA - vB) === 1 ? 1 : 0.5

  // 3. Tara (3)
  const taraDistA = ((nakB - nakA + 27) % 27) % 9 + 1
  const taraDistB = ((nakA - nakB + 27) % 27) % 9 + 1
  const badTaras = [3, 5, 7]
  const tara = !badTaras.includes(taraDistA) && !badTaras.includes(taraDistB) ? 3 : !badTaras.includes(taraDistA) || !badTaras.includes(taraDistB) ? 1.5 : 0

  // 4. Yoni (4)
  const yA = NAK_YONI[nakA]
  const yB = NAK_YONI[nakB]
  const isYoniEnemy = YONI_ENEMIES.some(([a, b]) => (a === yA && b === yB) || (a === yB && b === yA))
  const yoni = yA === yB ? 4 : isYoniEnemy ? 0 : 2.5

  // 5. Graha Maitri (5)
  const lordA = SIGN_LORD[chartA.moonSign]
  const lordB = SIGN_LORD[chartB.moonSign]
  let maitri = 3
  if (lordA === lordB) {
    maitri = 5
  } else {
    const aLikesB = PLANET_FRIENDS[lordA].friends.includes(lordB)
    const aHatesB = PLANET_FRIENDS[lordA].enemies.includes(lordB)
    const bLikesA = PLANET_FRIENDS[lordB].friends.includes(lordA)
    const bHatesA = PLANET_FRIENDS[lordB].enemies.includes(lordA)
    if (aLikesB && bLikesA) maitri = 5
    else if ((aLikesB && !bHatesA) || (bLikesA && !aHatesB)) maitri = 4
    else if (aHatesB && bHatesA) maitri = 0
    else if (aHatesB || bHatesA) maitri = 1
  }

  // 6. Gana (6)
  const gA = NAK_GANA[nakA]
  const gB = NAK_GANA[nakB]
  const gana = gA === gB ? 6 : (gA === 0 && gB === 1) || (gA === 1 && gB === 0) ? 5 : (gA === 1 && gB === 2) || (gA === 2 && gB === 1) ? 1 : 0

  // 7. Bhakoot (7)
  const signDiff = ((signB - signA + 12) % 12) + 1
  const badBhakoot = [2, 12, 5, 9, 6, 8].includes(signDiff)
  const bhakoot = badBhakoot && lordA !== lordB ? 0 : 7

  // 8. Nadi (8)
  const nadiSame = NAK_NADI[nakA] === NAK_NADI[nakB]
  const nadi = nadiSame ? 0 : 8

  const kootas: KootaScore[] = [
    { name: 'Varna', max: 1, score: varna, meaning: 'Spiritual ego & work ethic harmony' },
    { name: 'Vashya', max: 2, score: vashya, meaning: 'Mutual attraction & power balance' },
    { name: 'Tara', max: 3, score: tara, meaning: 'Destiny, health & longevity alignment' },
    { name: 'Yoni', max: 4, score: yoni, meaning: 'Intimacy & primal temperament' },
    { name: 'Graha Maitri', max: 5, score: maitri, meaning: 'Mental & emotional friendship' },
    { name: 'Gana', max: 6, score: gana, meaning: 'Core nature (Deva, Manushya, Rakshasa)' },
    { name: 'Bhakoot', max: 7, score: bhakoot, meaning: 'Family growth & financial flow' },
    { name: 'Nadi', max: 8, score: nadi, meaning: 'Vitality, genetics & nervous-system resonance' },
  ]

  const total = Math.round(kootas.reduce((acc, k) => acc + k.score, 0) * 10) / 10
  const percentage = Math.round((total / 36) * 100)
  const verdict =
    total >= 28
      ? 'Excellent Cosmic Alignment'
      : total >= 21
        ? 'Strong & Harmonious Match'
        : total >= 18
          ? 'Acceptable Match (Remedies Recommended)'
          : 'Challenging Alignment — Needs Conscious Guidance'

  return {
    total,
    max: 36,
    percentage,
    verdict,
    kootas,
    nadiDosha: nadiSame,
    bhakootDosha: bhakoot === 0,
  }
}
