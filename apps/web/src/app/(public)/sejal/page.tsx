import type { Metadata } from "next";
import { FOUNDER_PROFILES } from "@/lib/founders";
import { FounderNfcPage } from "@/components/marketing/FounderNfcPage";

const profile = FOUNDER_PROFILES.sejal;

export const metadata: Metadata = {
  title: `${profile.name} — Healing Facilitator & Co-Founder | AUMVEDA`,
  description: profile.shortBio,
  alternates: { canonical: "/sejal" },
  openGraph: {
    title: `${profile.name} — AUMVEDA`,
    description: profile.shortBio,
    images: [{ url: profile.photo, alt: profile.photoAlt }],
  },
};

export default function SejalPage() {
  return <FounderNfcPage profile={profile} />;
}
