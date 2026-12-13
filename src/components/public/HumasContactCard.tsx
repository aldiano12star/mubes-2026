"use client";

import React from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { MessageSquare, ChevronRight } from "lucide-react";
import { EVENT_DEFAULTS } from "@/lib/constants";
import { formatWhatsappDisplay } from "@/lib/utils";

interface HumasContactCardProps {
  contactName?: string;
  contactWhatsapp?: string;
}

/**
 * Kartu Narahubung Humas yang digunakan di sidebar desktop (EventBriefingSection)
 * dan di bagian bawah halaman pada layar mobile (tepat di atas WebFooter).
 */
export function HumasContactCard({
  contactName = EVENT_DEFAULTS.contactName,
  contactWhatsapp = EVENT_DEFAULTS.contactWhatsapp,
}: HumasContactCardProps) {
  const cleanContactWhatsapp = contactWhatsapp.replace(/\D/g, "");
  const waUrl = `https://wa.me/${cleanContactWhatsapp}?text=${encodeURIComponent(
    "Halo Kak Isyana, saya ingin bertanya terkait acara Musyawarah Besar (Mubes) Saba ExploIT 2026..."
  )}`;

  return (
    <div className="relative border-2 border-[#0F1923] bg-[#0F1923] text-[#ECE8E1] valo-chamfer p-6 sm:p-7 space-y-5 overflow-hidden shadow-2xl">
      <div className="absolute -right-12 -bottom-8 w-64 h-32 opacity-10 pointer-events-none select-none">
        <Image
          src="/images/valorant/weapon-vandal.png"
          alt=""
          fill
          sizes="250px"
          className="object-contain filter invert"
        />
      </div>

      {/* Card Header */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
        <MessageSquare className="h-5 w-5 text-[#FF4655] shrink-0" />
        <h3 className="font-display font-bold uppercase text-lg text-white tracking-wide">
          NARAHUBUNG HUMAS
        </h3>
      </div>

      <p className="font-sans text-xs text-white/70 leading-relaxed">
        Memerlukan informasi lebih lanjut mengenai jadwal atau koordinasi kedatangan? Hubungi koordinator Humas Saba ExploIT:
      </p>

      {/* Contact Information Box */}
      <div className="p-4 bg-[#14202C] border border-white/10 space-y-1.5">
        <span className="font-condensed font-bold text-[10px] tracking-[0.2em] text-[#FF4655] uppercase block">
          KOORDINATOR HUMAS
        </span>
        <p className="font-display font-bold uppercase text-base sm:text-lg text-white tracking-wide">
          {contactName}
        </p>
        <p className="font-mono text-xs text-white/80 tabular-nums">
          {formatWhatsappDisplay(cleanContactWhatsapp)}
        </p>
      </div>

      {/* Action Button for WhatsApp */}
      <motion.a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 28 }}
        className="riot-btn-frame w-full min-h-[48px]"
      >
        <span className="riot-btn-inner flex items-center justify-center gap-2">
          <MessageSquare className="h-4 w-4 shrink-0" />
          <span>Chat WhatsApp</span>
          <ChevronRight className="h-4 w-4 shrink-0" />
        </span>
      </motion.a>
    </div>
  );
}
