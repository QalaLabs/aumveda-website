import type { Metadata } from "next";
import { FOUNDER_PROFILES } from "@/lib/founders";
import { FounderNfcPage } from "@/components/marketing/FounderNfcPage";

const profile = FOUNDER_PROFILES.archana;

export const metadata: Metadata = {
  title: `${profile.name} — Vedic Practitioner & Co-Founder | AUMVEDA`,
  description: profile.shortBio,
  alternates: { canonical: "/archana" },
  openGraph: {
    title: `${profile.name} — AUMVEDA`,
    description: profile.shortBio,
    images: [{ url: profile.photo, alt: profile.photoAlt }],
  },
};

export default function ArchanaPage() {
  return <FounderNfcPage profile={profile} />;
}
