"use client";

import React from 'react';
import Link from 'next/link';
import { Card, CardContent } from "@/components/ui/card";
import {
  Sparkles,
  Moon,
  Sun,
  Book,
  Hash,
  UserCircle,
  ArrowRight,
  Star,
  ShieldCheck,
  Compass,
  Activity,
  Gem,
  Music
} from "lucide-react";
import { motion } from "framer-motion";

const TOOLS = [
  {
    id: 'kundli-checker',
    title: "Kundli Checker & Gun Milan",
    desc: "Check Mangal Dosha, Kaal Sarp, Shani Sade Sati & 36-point Ashtakoota compatibility.",
    icon: ShieldCheck,
    color: "text-orange-600",
    bg: "bg-orange-50",
    badge: "Most Searched",
    path: "/tools/kundli-checker"
  },
  {
    id: 'kundli',
    title: "Kundli Generator",
    desc: "Generate your sidereal Vedic birth chart, North Indian Lagna diagram & Vimshottari Dasha.",
    icon: Sun,
    color: "text-orange-500",
    bg: "bg-orange-50",
    path: "/tools/kundli"
  },
  {
    id: 'vastu-checker',
    title: "Home & Office Vastu Checker",
    desc: "Audit your room directions for Vastu Harmony Score & non-demolition remedies.",
    icon: Compass,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    badge: "New",
    path: "/tools/vastu-checker"
  },
  {
    id: 'nervous-system-check',
    title: "Nervous System State Check",
    desc: "Polyvagal & burnout assessment to map fight-or-flight, freeze, or ventral safety.",
    icon: Activity,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
    badge: "New",
    path: "/tools/nervous-system-check"
  },
  {
    id: 'chakra-crystal-finder',
    title: "Chakra & Crystal Finder",
    desc: "7-chakra energetic diagnostic with personalized crystal & Solfeggio prescriptions.",
    icon: Gem,
    color: "text-purple-600",
    bg: "bg-purple-50",
    badge: "New",
    path: "/tools/chakra-crystal-finder"
  },
  {
    id: 'sound-healing',
    title: "Solfeggio Frequency Lab",
    desc: "Interactive 174–963 Hz Solfeggio & 6 Hz Theta binaural audio player for calm & sleep.",
    icon: Music,
    color: "text-sky-600",
    bg: "bg-sky-50",
    badge: "New",
    path: "/tools/sound-healing"
  },
  {
    id: 'numerology',
    title: "Moolank & Bhagyank",
    desc: "Calculate your core Vedic numerology numbers and their karmic influence.",
    icon: Hash,
    color: "text-amber-500",
    bg: "bg-amber-50",
    path: "/tools/numerology"
  },
  {
    id: 'tarot',
    title: "Tarot Picker",
    desc: "Draw from the sacred deck for immediate intuitive guidance.",
    icon: Moon,
    color: "text-slate-900",
    bg: "bg-amber-50",
    path: "/tools/tarot"
  },
  {
    id: 'mbti',
    title: "MBTI Personality Test",
    desc: "Discover your psychological archetype with animated cognitive insights.",
    icon: UserCircle,
    color: "text-slate-900",
    bg: "bg-amber-50",
    path: "/tools/mbti"
  },
  {
    id: 'answer-book',
    title: "The Answer Book",
    desc: "Ask a question and let the universe provide an immediate oracle reflection.",
    icon: Book,
    color: "text-emerald-500",
    bg: "bg-emerald-50",
    path: "/tools/answer-book"
  }
];

const FreeTools = () => {
  return (
    <div className="min-h-screen bg-white">
      <div className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-6 space-y-16">
          <header className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 border border-amber-100 text-amber-600 text-[10px] font-black uppercase tracking-[0.3em]">
              <Sparkles className="w-3 h-3" /> Free Neuro-Vedic Tools
            </div>
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-slate-900 leading-tight">
              The Digital <br />
              <span className="text-amber-600">Apothecary</span>
            </h1>
            <p className="text-xl text-slate-500 leading-relaxed">
              Explore our suite of 10 interactive Vedic astrology, Vastu, somatic, crystal, and sound healing tools designed to provide clarity, alignment, and a daily dose of healing.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {TOOLS.map((tool, i) => (
              <motion.div
                key={tool.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={tool.path}>
                  <Card className="border-none shadow-xl rounded-[40px] overflow-hidden bg-white group hover:shadow-2xl transition-all duration-500 h-full">
                    <CardContent className="p-10 space-y-6">
                      <div className="flex items-start justify-between">
                        <div className={`w-16 h-16 rounded-2xl ${tool.bg} flex items-center justify-center group-hover:scale-110 transition-transform duration-500`}>
                          <tool.icon className={`w-8 h-8 ${tool.color}`} />
                        </div>
                        {tool.badge && (
                          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-widest">
                            {tool.badge}
                          </span>
                        )}
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-2xl font-serif font-bold text-slate-900">{tool.title}</h3>
                        <p className="text-sm text-slate-500 leading-relaxed">
                          {tool.desc}
                        </p>
                      </div>
                      <div className="pt-4 flex items-center gap-2 text-amber-600 font-bold text-xs uppercase tracking-widest">
                        Open Tool <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>

          <section className="bg-slate-900 rounded-[60px] p-12 md:p-24 text-center space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-12 opacity-10">
              <Star className="w-64 h-64 text-amber-400" />
            </div>
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-white">Neuro-Vedic Wisdom</h2>
            <p className="text-slate-400 max-w-xl mx-auto leading-relaxed">
              Every diagnostic bridges ancient Indian Jyotish &amp; Vastu with modern polyvagal neuroscience — and unlocks a personalized report from Archana &amp; Sejal Jain.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default FreeTools;
