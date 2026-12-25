'use client'

import React from 'react'
import { VEDIC_SIGNS, type PlanetPlacement } from '@/lib/astrology/vedicEngine'
import { PLANET_SHORT } from '@/lib/astrology/kundliHelpers'

interface NorthIndianChartProps {
  risingSign: string | null
  moonSign: string
  planets: PlanetPlacement[]
  title?: string
}

/**
 * Classic North Indian Diamond Kundli Chart (SVG)
 * Houses 1..12 are fixed in position; Rasi (sign) numbers rotate based on Lagna.
 */
const HOUSE_CENTERS: Record<number, { x: number; y: number }> = {
  1: { x: 150, y: 72 },
  2: { x: 78, y: 38 },
  3: { x: 36, y: 78 },
  4: { x: 78, y: 150 },
  5: { x: 36, y: 222 },
  6: { x: 78, y: 262 },
  7: { x: 150, y: 228 },
  8: { x: 222, y: 262 },
  9: { x: 264, y: 222 },
  10: { x: 222, y: 150 },
  11: { x: 264, y: 78 },
  12: { x: 222, y: 38 },
}

export function NorthIndianChart({ risingSign, moonSign, planets, title }: NorthIndianChartProps) {
  const ascSign = risingSign || moonSign
  const ascIdx = Math.max(0, VEDIC_SIGNS.indexOf(ascSign as (typeof VEDIC_SIGNS)[number]))

  const planetsByHouse: Record<number, string[]> = {}
  for (let h = 1; h <= 12; h++) planetsByHouse[h] = []
  for (const p of planets) {
    planetsByHouse[p.house]?.push(PLANET_SHORT[p.name] || p.name.slice(0, 2))
  }

  return (
    <div className="flex flex-col items-center gap-3">
      {title && <p className="text-xs font-black uppercase tracking-widest text-slate-500">{title}</p>}
      <svg
        viewBox="0 0 300 300"
        className="w-full max-w-[320px] aspect-square bg-amber-50/40 rounded-2xl border border-amber-200/80 shadow-inner"
        role="img"
        aria-label={title || 'North Indian Vedic Birth Chart'}
      >
        {/* Outer Square */}
        <rect x="10" y="10" width="280" height="280" fill="none" stroke="#b45309" strokeWidth="1.5" />
        {/* Diagonals */}
        <line x1="10" y1="10" x2="290" y2="290" stroke="#d97706" strokeWidth="1" strokeOpacity="0.65" />
        <line x1="290" y1="10" x2="10" y2="290" stroke="#d97706" strokeWidth="1" strokeOpacity="0.65" />
        {/* Inner Diamond */}
        <polygon
          points="150,10 290,150 150,290 10,150"
          fill="none"
          stroke="#b45309"
          strokeWidth="1.2"
        />

        {/* House Sign Numbers & Planets */}
        {Array.from({ length: 12 }, (_, idx) => {
          const house = idx + 1
          const signNum = ((ascIdx + idx) % 12) + 1
          const pos = HOUSE_CENTERS[house]
          const pList = planetsByHouse[house] || []
          return (
            <g key={house}>
              <text
                x={pos.x}
                y={pos.y - 10}
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill="#92400e"
                opacity="0.7"
              >
                {signNum}
              </text>
              {pList.length > 0 && (
                <text
                  x={pos.x}
                  y={pos.y + 6}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="800"
                  fill="#0f172a"
                >
                  {pList.slice(0, 3).join(' ')}
                </text>
              )}
              {pList.length > 3 && (
                <text
                  x={pos.x}
                  y={pos.y + 18}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="800"
                  fill="#0f172a"
                >
                  {pList.slice(3).join(' ')}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <p className="text-[11px] text-slate-400">
        North Indian Lagna Chart · Numbers show Rasi (1=Aries … 12=Pisces)
      </p>
    </div>
  )
}
