"use client";

import React from "react";
import { EVENT_DEFAULTS } from "@/lib/constants";

interface WeaponSweepDividerProps {
  eventDateDisplay?: string;
}

export function WeaponSweepDivider({
  eventDateDisplay = EVENT_DEFAULTS.eventDateDisplay,
}: WeaponSweepDividerProps) {
  const formattedDate = eventDateDisplay.toUpperCase();
  const marqueeText = `MUBES SABA EXPLOIT 2026 • ${formattedDate} • SMA NEGERI 1 BANTUL • RUANG PRINGGODANI • RADIANT PASS Rp 20.000 • KONFIRMASI KEHADIRAN SEKARANG • `;

  return (
    <div className="relative w-full overflow-hidden bg-[#0F1923] pt-5 pb-4 sm:pt-7 sm:pb-5 select-none">
      {/* ── HIGH-CONTRAST KINETIC RED MARQUEE ── */}
      <div className="relative w-full bg-[#FF4655] py-2.5 sm:py-3 transform -rotate-1.5 scale-105 border-y-2 border-white/20 shadow-lg overflow-hidden">
        <div className="animate-valo-marquee whitespace-nowrap flex items-center font-condensed font-bold text-sm sm:text-lg tracking-[0.22em] text-white uppercase">
          <span>{marqueeText}</span>
          <span>{marqueeText}</span>
          <span>{marqueeText}</span>
          <span>{marqueeText}</span>
        </div>
      </div>

      {/* ── SLEEK GEOMETRIC VALORANT DIVIDER ── */}
      <div
        aria-hidden="true"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 flex items-center gap-3"
      >
        <span className="h-[2px] w-8 sm:w-14 bg-[#FF4655] shrink-0" />
        <span className="h-1.5 w-1.5 rotate-45 bg-[#00E5FF] shrink-0" />
        <span className="h-px flex-1 bg-gradient-to-r from-[#2A3B4C] via-[#2A3B4C]/60 to-transparent" />
        <span className="font-mono text-[10px] tracking-[0.24em] text-ink-subtle uppercase shrink-0">
          SECTOR 02
        </span>
        <span className="h-px flex-1 bg-gradient-to-l from-[#2A3B4C] via-[#2A3B4C]/60 to-transparent" />
        <span className="h-1.5 w-1.5 rotate-45 bg-[#FF4655] shrink-0" />
        <span className="h-[2px] w-8 sm:w-14 bg-[#00E5FF] shrink-0" />
      </div>
    </div>
  );
}
