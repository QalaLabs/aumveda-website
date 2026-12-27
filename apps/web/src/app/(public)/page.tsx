import type { Metadata } from "next";
import HomePage from "@/components/homepage/HomePage";

export const metadata: Metadata = {
  title: {
    absolute: "AUMVEDA — Mother–Daughter Neuro-Vedic Healing",
  },
  description:
    "Your Daily Dose of Healing. Mother–daughter Neuro-Vedic practice — Archana Jain & Sejal Jain — Delhi. Hand-curated and energized crystals from Jaipur gemstone artisans.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "AUMVEDA — Your Daily Dose of Healing",
    description:
      "Mother–Daughter Neuro-Vedic Healing. Eastern wisdom held with Western nervous-system practice.",
    url: "/",
  },
};

/**
 * Cinematic scroll-driven marketing homepage — R3F scene + GSAP/Lenis
 * choreography. See src/components/homepage/HomePage.tsx.
 * Primary CTAs open the portal at /step-1. Public layout hides site footer on home.
 */
export default function Page() {
  return <HomePage />;
}
