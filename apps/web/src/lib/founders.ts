import { CONTACT_PHONE, CONTACT_PHONE_DISPLAY } from "@/lib/contact";

export type FounderSlug = "archana" | "sejal";

export interface FounderModality {
  name: string;
  detail: string;
  href: string;
}

export interface FounderProfile {
  slug: FounderSlug;
  name: string;
  firstName: string;
  lastName: string;
  role: string;
  eyebrow: string;
  location: string;
  photo: string;
  photoAlt: string;
  quote: string;
  shortBio: string;
  story: string[];
  modalities: FounderModality[];
  highlights: { value: string; label: string }[];
  whatsappMessage: string;
  contactServiceParam: string;
  otherFounder: {
    slug: FounderSlug;
    name: string;
    role: string;
    relation: string;
    photo: string;
  };
}

export const FOUNDERS_TOGETHER_IMAGE = "/marketing/founders-together.png";

export const FOUNDER_PROFILES: Record<FounderSlug, FounderProfile> = {
  archana: {
    slug: "archana",
    name: "Archana Jain",
    firstName: "Archana",
    lastName: "Jain",
    role: "Vedic Practitioner & Healer · Co-Founder, AUMVEDA",
    eyebrow: "Mother · Eastern Lineage",
    location: "Delhi Sanctuary · Jaipur Gemstone Lineage",
    photo: "/retreat/mussoorie/asset-23.jpg",
    photoAlt: "Archana Jain, Vedic Practitioner and Co-Founder of AUMVEDA",
    quote:
      "We are not separate from the universe; we are a localized expression of its geometry. To align the home, the chart, and the ritual is to remove friction from a life.",
    shortBio:
      "Over 25 years of Vastu Shastra, Jyotish astrology, tarot, karmic ritual, and hand-energized crystals sourced directly with generational Jaipur gemstone artisans.",
    story: [
      "Archana Jain brings more than twenty-five years of lived Vedic practice to AUMVEDA. From her sanctuary in Delhi, she maps the outer and energetic architecture of a person's life — reading natal charts, harmonising living and working spaces through Vastu Shastra, and guiding karmic transitions with quiet precision.",
      "Every crystal and gemstone recommended through AUMVEDA is hand-curated alongside generational Jaipur artisans and personally energized through sacred ritual in Delhi, ensuring authenticity and energetic integrity rather than commercial mass-sourcing.",
      "Working in tandem with her daughter Sejal, Archana ensures that spiritual insight never floats ungrounded — giving leaders, families, and seekers an anchor of lineage, timing, and sacred space.",
    ],
    modalities: [
      {
        name: "Jyotish & Vedic Astrology",
        detail: "Natal chart decoding, planetary transits, and karmic timing protocols.",
        href: "/tools/kundli-checker",
      },
      {
        name: "Vastu Shastra",
        detail: "Spatial harmonisation for homes, sanctuaries, and leadership offices.",
        href: "/tools/vastu-checker",
      },
      {
        name: "Tarot & Intuitive Guidance",
        detail: "Grounded clarity for pivotal personal and professional crossroads.",
        href: "/tools/tarot",
      },
      {
        name: "Energized Jaipur Crystals",
        detail: "Raw, ethically sourced gemstones consecrated through Vedic ritual.",
        href: "/shop",
      },
      {
        name: "Past Life & Karmic Ritual",
        detail: "Releasing inherited patterns and restoring ancestral alignment.",
        href: "/services",
      },
      {
        name: "Relationship & Life Coaching",
        detail: "Dharmic perspective for couples, families, and life transitions.",
        href: "/services",
      },
    ],
    highlights: [
      { value: "25+", label: "Years of Vedic Practice" },
      { value: "100+", label: "Spaces Harmonised" },
      { value: "Jaipur", label: "Direct Artisan Lineage" },
    ],
    whatsappMessage:
      "Namaste Archana ji, I found your AUMVEDA card and would love to connect regarding a consultation.",
    contactServiceParam: "astrology",
    otherFounder: {
      slug: "sejal",
      name: "Sejal Jain",
      role: "Healing Facilitator & Wellness Coach",
      relation: "Daughter · Western & Somatic Lineage",
      photo: "/retreat/mussoorie/asset-21.jpg",
    },
  },
  sejal: {
    slug: "sejal",
    name: "Sejal Jain",
    firstName: "Sejal",
    lastName: "Jain",
    role: "Healing Facilitator & Wellness Coach · Co-Founder, AUMVEDA",
    eyebrow: "Daughter · Somatics & Neuroscience",
    location: "Delhi Sanctuary · Online Worldwide",
    photo: "/retreat/mussoorie/asset-21.jpg",
    photoAlt: "Sejal Jain, Healing Facilitator and Co-Founder of AUMVEDA",
    quote:
      "Insight alone does not calm a dysregulated nervous system. True healing begins when the body finally feels safe enough to let go.",
    shortBio:
      "CBT-informed coaching, hypnotherapy, breathwork, vagus nerve regulation, sound therapy, and somatic trauma release for high-pressure leaders and seekers.",
    story: [
      "Sejal Jain holds the Western clinical and somatic lens of AUMVEDA. Based in Delhi and working with clients globally, she specializes in helping high-performing founders, executives, and seekers who appear composed on the outside while carrying silent hyperarousal or emotional exhaustion within.",
      "Combining CBT-informed cognitive reframing, deep-state hypnotherapy, breathwork, vagal toning, and vibrational sound healing, Sejal translates nervous-system science into practical daily protocols — what AUMVEDA calls your Daily Dose of Healing.",
      "Alongside her mother Archana, she bridges evidence-based regulation with ancient Vedic wisdom so clients never have to split themselves between science and spirit.",
    ],
    modalities: [
      {
        name: "Somatic & Vagal Regulation",
        detail: "Nervous-system de-escalation for chronic stress and hyperarousal.",
        href: "/tools/nervous-system-check",
      },
      {
        name: "CBT-Informed Coaching",
        detail: "Identifying and rewiring subconscious thinking traps and burnout loops.",
        href: "/thinking-traps",
      },
      {
        name: "Deep-State Hypnotherapy",
        detail: "Subconscious pattern release in a grounded, trauma-informed container.",
        href: "/services",
      },
      {
        name: "Sound & Frequency Healing",
        detail: "Himalayan singing bowls, rainsticks, and acoustic nervous-system reset.",
        href: "/tools/sound-healing",
      },
      {
        name: "Breathwork Facilitation",
        detail: "Targeted pranayama and physiological sighs for immediate state shifts.",
        href: "/daily-dose",
      },
      {
        name: "Retreats & Corporate Wellness",
        detail: "Immersive group resets in Mussoorie, Goa, and Delhi sanctuaries.",
        href: "/retreats",
      },
    ],
    highlights: [
      { value: "500+", label: "Leaders & Clients Guided" },
      { value: "01", label: "Daily Dose Protocol" },
      { value: "Delhi", label: "Sanctuary & Global Online" },
    ],
    whatsappMessage:
      "Hi Sejal, I found your AUMVEDA card and would love to connect regarding a session.",
    contactServiceParam: "cbt",
    otherFounder: {
      slug: "archana",
      name: "Archana Jain",
      role: "Vedic Practitioner & Healer",
      relation: "Mother · Eastern & Vedic Lineage",
      photo: "/retreat/mussoorie/asset-23.jpg",
    },
  },
};

export function buildFounderVCard(profile: FounderProfile, pageUrl: string): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${profile.lastName};${profile.firstName};;;`,
    `FN:${profile.name}`,
    "ORG:AUMVEDA",
    `TITLE:${profile.role}`,
    `TEL;TYPE=CELL,VOICE:+${CONTACT_PHONE}`,
    `URL:${pageUrl}`,
    "ADR;TYPE=WORK:;;Delhi Sanctuary;Delhi;;India",
    `NOTE:${profile.shortBio} (${CONTACT_PHONE_DISPLAY})`,
    "END:VCARD",
  ];
  return lines.join("\r\n");
}
