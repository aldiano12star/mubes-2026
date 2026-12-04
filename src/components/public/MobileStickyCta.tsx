"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight } from "lucide-react";
import { EVENT_DEFAULTS } from "@/lib/constants";

interface MobileStickyCtaProps {
  entryFeeLabel?: string;
  entryFeeAmount?: string;
}

export function MobileStickyCta({
  entryFeeLabel = EVENT_DEFAULTS.entryFeeLabel,
  entryFeeAmount = EVENT_DEFAULTS.entryFeeAmount,
}: MobileStickyCtaProps) {
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const [isRsvpVisible, setIsRsvpVisible] = useState(false);
  const [isFooterVisible, setIsFooterVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const heroEl = document.getElementById("hero-section");
    const rsvpEl = document.getElementById("rsvp-section");
    const footerEl = document.querySelector("footer");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === heroEl) {
            setIsHeroVisible(entry.isIntersecting);
          } else if (entry.target === rsvpEl) {
            setIsRsvpVisible(entry.isIntersecting);
          } else if (entry.target === footerEl) {
            setIsFooterVisible(entry.isIntersecting);
          }
        }
      },
      {
        threshold: 0.05,
      }
    );

    if (heroEl) observer.observe(heroEl);
    if (rsvpEl) observer.observe(rsvpEl);
    if (footerEl) observer.observe(footerEl);

    return () => observer.disconnect();
  }, []);

  const shouldShow = !isHeroVisible && !isRsvpVisible && !isFooterVisible;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          key="mobile-sticky-cta"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
          className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-[#0F1923]/95 backdrop-blur-md border-t border-[#2A3B4C] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(0,0,0,0.5)]"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <span className="font-condensed font-bold text-[10px] tracking-[0.18em] text-ink-muted uppercase block whitespace-nowrap truncate">
                {entryFeeLabel}
              </span>
              <span className="text-[#00E5FF] font-mono font-bold text-sm tracking-wide tabular-nums whitespace-nowrap truncate block">
                {entryFeeAmount}
              </span>
            </div>

            <motion.a
              href="#rsvp-section"
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className="min-h-[44px] shrink-0 px-4 py-2.5 bg-[#FF4655] hover:bg-[#FF4655]/90 text-white font-condensed font-bold text-xs tracking-[0.16em] uppercase inline-flex items-center justify-center gap-1.5 shadow-md"
            >
              <span className="whitespace-nowrap">KONFIRMASI KEHADIRAN</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </motion.a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
