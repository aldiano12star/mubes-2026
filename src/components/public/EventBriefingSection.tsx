"use client";

import React, { useRef, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  MapPin,
  Calendar,
  Clock,
  MessageSquare,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Crosshair,
  ZoomIn,
  ZoomOut,
  X,
  Info,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EVENT_DEFAULTS } from "@/lib/constants";
import { HumasContactCard } from "@/components/public/HumasContactCard";

export interface RundownItem {
  time: string;
  title: string;
  description: string;
}

type VenuePinCode = "A" | "R" | "P";

interface VenuePin {
  code: VenuePinCode;
  pinLabel: string;
  pillLabel: string;
  title: string;
  subtitle: string;
  color: string;
  dotClass: string;
  badgeClass: string;
  pillActiveClass: string;
  positionClass: string;
  labelOffsetClass: string;
}

const VENUE_PINS: VenuePin[] = [
  {
    code: "A",
    pinLabel: "ACARA",
    pillLabel: "ACARA",
    title: "SITE A",
    subtitle: "Ruang Pringgodani (Tempat Utama Acara)",
    color: "#FF4655",
    dotClass: "bg-[#FF4655]",
    badgeClass: "border-[#FF4655] bg-[#FF4655] text-white",
    pillActiveClass: "bg-[#FF4655]/15 border-[#FF4655] text-[#FF4655]",
    positionClass: "top-[60.0%] left-[38.5%]",
    labelOffsetClass: "bottom-full mb-0.5 right-1/2 translate-x-1/4",
  },
  {
    code: "R",
    pinLabel: "REG",
    pillLabel: "REGISTRASI",
    title: "CHECKPOINT",
    subtitle: "Meja Registrasi Peserta (Teras Gedung Utama)",
    color: "#FF9F1C",
    dotClass: "bg-[#FF9F1C]",
    badgeClass: "border-[#FF9F1C] bg-[#FF9F1C] text-[#0F1923]",
    pillActiveClass: "bg-[#FF9F1C]/15 border-[#FF9F1C] text-[#FF9F1C]",
    positionClass: "top-[59.5%] left-[42.8%]",
    labelOffsetClass: "top-full mt-0.5 left-1/2 -translate-x-1/4",
  },
  {
    code: "P",
    pinLabel: "PARKIR",
    pillLabel: "PARKIR",
    title: "SPAWN",
    subtitle: "Area Parkir Peserta Mubes (Sisi Barat)",
    color: "#00E5FF",
    dotClass: "bg-[#00E5FF]",
    badgeClass: "border-[#00E5FF] bg-[#00E5FF] text-[#0F1923]",
    pillActiveClass: "bg-[#00E5FF]/15 border-[#00E5FF] text-[#00E5FF]",
    positionClass: "top-[55.5%] left-[78.5%]",
    labelOffsetClass: "top-full mt-0.5 left-1/2 -translate-x-1/2",
  },
];

interface EventBriefingSectionProps {
  rundown?: RundownItem[];
  contactName?: string;
  contactWhatsapp?: string;
  eventLocation?: string;
  eventDateDisplay?: string;
  eventTimeDisplay?: string;
  schoolPhotoSrc?: string;
  schoolBlueprintSrc?: string | null;
}

const DEFAULT_RUNDOWN: RundownItem[] = [
  {
    time: "09.00 – 09.30 WIB",
    title: "Open Gate & Registrasi",
    description:
      "Registrasi peserta di meja Humas, pemindaian E-Ticket QR, dan persiapan acara.",
  },
  {
    time: "09.30 – 09.55 WIB",
    title: "Pembukaan & Sambutan",
    description:
      "Pembukaan oleh MC, menyanyikan lagu Indonesia Raya, serta sambutan Ketua Panitia, Presiden Saba ExploIT, dan Pembimbing.",
  },
  {
    time: "09.55 – 10.35 WIB",
    title: "Laporan Proker & Sidang AD/ART",
    description:
      "Penyampaian laporan program kerja, keanggotaan, serta pembahasan AD/ART organisasi.",
  },
  {
    time: "10.35 – 11.55 WIB",
    title: "Perkenalan Anggota & Sharing Session",
    description:
      "Sesi perkenalan anggota dilanjutkan tanya jawab dan kilas balik lintas generasi.",
  },
  {
    time: "11.55 – 12.45 WIB",
    title: "ISHOMA",
    description:
      "Istirahat, sholat, dan makan bersama seluruh peserta dan alumni.",
  },
  {
    time: "12.45 – 13.45 WIB",
    title: "Games & Pembagian Hadiah",
    description:
      "Dua permainan interaktif MUBES, penyampaian kesan-pesan pemenang, dan penyerahan hadiah.",
  },
  {
    time: "13.45 – 13.55 WIB",
    title: "Penutup & Foto Bersama",
    description:
      "Penutupan resmi MUBES 2026 dan sesi dokumentasi bersama seluruh generasi.",
  },
];

export function EventBriefingSection({
  rundown = DEFAULT_RUNDOWN,
  contactName = EVENT_DEFAULTS.contactName,
  contactWhatsapp = EVENT_DEFAULTS.contactWhatsapp,
  eventLocation = EVENT_DEFAULTS.eventLocation,
  eventDateDisplay = EVENT_DEFAULTS.eventDateDisplay,
  eventTimeDisplay = EVENT_DEFAULTS.eventTimeDisplay,
  schoolPhotoSrc = "/images/venue/school-photo.jpg",
  schoolBlueprintSrc = "/venue/school-blueprint.jpg",
}: EventBriefingSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const schoolPhotoRef = useRef<HTMLDivElement>(null);

  // Fallback state untuk foto & blueprint venue sekolah
  const [useFallbackPhoto, setUseFallbackPhoto] = useState(false);
  const [useFallbackBlueprint, setUseFallbackBlueprint] = useState(false);

  // State ekspansi susunan acara panjang (> 6 sesi)
  const [isExpanded, setIsExpanded] = useState(false);

  // State sesi acara aktif untuk interaksi ketuk (tap) pada HP
  const [activeSessionIndex, setActiveSessionIndex] = useState<number | null>(null);

  // State pin lokasi interaktif pada foto udara SMAN 1 Bantul
  const [activePinCode, setActivePinCode] = useState<VenuePinCode>("A");
  const activePin =
    VENUE_PINS.find((pin) => pin.code === activePinCode) ?? VENUE_PINS[0];

  // State modal lightbox & zoom denah sekolah (1x - 2.5x)
  const [isBlueprintOpen, setIsBlueprintOpen] = useState(false);
  const [blueprintZoom, setBlueprintZoom] = useState(1);
  const blueprintScrollRef = useRef<HTMLDivElement>(null);
  const isPanningRef = useRef(false);
  const panStartRef = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });

  useEffect(() => {
    if (!isBlueprintOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsBlueprintOpen(false);
        setBlueprintZoom(1);
      }
    };

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    document.documentElement.style.overscrollBehavior = "none";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isBlueprintOpen]);

  // Scroll-to-zoom pada area pratinjau denah (1x s/d 2.5x kelipatan 0.25x)
  useEffect(() => {
    if (!isBlueprintOpen) return;
    const container = blueprintScrollRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      setBlueprintZoom((prev) => {
        const next = Math.round((prev + delta) * 100) / 100;
        return Math.min(2.5, Math.max(1, next));
      });
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      container.removeEventListener("wheel", handleWheel);
    };
  }, [isBlueprintOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // 1. Scroll reveal judul Lokasi Acara & Susunan Acara
      gsap.fromTo(
        ".section-title-reveal",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.2,
          ease: "power2.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 80%",
          },
        }
      );

      // 2. Scroll reveal baris rundown
      if (timelineRef.current) {
        const rows = timelineRef.current.querySelectorAll(".rundown-row");
        gsap.fromTo(
          rows,
          { opacity: 0, x: -20 },
          {
            opacity: 1,
            x: 0,
            stagger: 0.08,
            duration: 0.45,
            ease: "power2.out",
            scrollTrigger: {
              trigger: timelineRef.current,
              start: "top 82%",
            },
          }
        );
      }
      // 3. Scroll-Scrubbed Parallax untuk foto udara SMA Negeri 1 Bantul
      if (schoolPhotoRef.current) {
        gsap.fromTo(
          schoolPhotoRef.current,
          { yPercent: -4, scale: 1.08 },
          {
            yPercent: 4,
            scale: 1.08,
            ease: "none",
            scrollTrigger: {
              trigger: schoolPhotoRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      }

      // 4. Tactical Clip-Path Wipe Reveal untuk kartu utama
      gsap.fromTo(
        ".tactical-wipe-card",
        { clipPath: "inset(0 0 12% 0)", y: 24, opacity: 0 },
        {
          clipPath: "inset(0 0 0% 0)",
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".tactical-wipe-card",
            start: "top 85%",
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const baseRundown = rundown.slice(0, 5);
  const extraRundown = rundown.slice(5);
  const hiddenCount = extraRundown.length;

  const renderRundownRow = (item: RundownItem, idx: number) => {
    const stepNum = String(idx + 1).padStart(2, "0");
    const isActive = activeSessionIndex === idx;

    return (
      <motion.div
        key={`${item.time}-${idx}`}
        onClick={() =>
          setActiveSessionIndex((prev) => (prev === idx ? null : idx))
        }
        whileTap={{ scale: 0.99 }}
        transition={{ type: "spring", stiffness: 420, damping: 28 }}
        className={`rundown-row group relative py-5 sm:py-6 px-4 transition-all duration-300 flex flex-col sm:flex-row sm:items-baseline gap-4 sm:gap-6 border-l-4 cursor-pointer select-none ${
          isActive
            ? "bg-[#0F1923]/[0.08] border-l-[#FF4655]"
            : "hover:bg-[#0F1923]/[0.035] border-l-transparent hover:border-l-[#FF4655]"
        }`}
      >
        <div
          className={`font-display font-bold text-3xl sm:text-4xl transition-colors shrink-0 w-12 ${
            isActive
              ? "text-[#FF4655]"
              : "text-[#0F1923]/30 group-hover:text-[#FF4655]"
          }`}
        >
          {stepNum}
        </div>

        <div className="font-mono font-bold text-xs sm:text-sm text-[#FF4655] shrink-0 sm:w-44 tracking-wider">
          {item.time}
        </div>

        <div
          className={`min-w-0 flex-1 space-y-1 transition-transform duration-300 ${
            isActive ? "translate-x-1" : "group-hover:translate-x-1.5"
          }`}
        >
          <h3 className="font-display font-bold uppercase text-lg sm:text-xl text-[#0F1923] tracking-wide">
            {item.title}
          </h3>
          <p className="font-sans text-xs sm:text-sm text-[#0F1923]/75 leading-relaxed">
            {item.description}
          </p>
        </div>
      </motion.div>
    );
  };

  return (
    <section
      id="rundown-section"
      ref={containerRef}
      className="relative w-full bg-[#ECE8E1] text-[#0F1923] py-16 sm:py-24 scroll-mt-20 valo-slash-top valo-slash-bottom"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* ── BAGIAN ATAS: LOKASI ACARA & VENUE SHOWCASE ── */}
        <div id="denah-section" className="space-y-6 scroll-mt-24">
          {/* Section Header */}
          <div className="section-title-reveal flex items-center gap-3">
            <span className="w-8 h-[2px] bg-[#FF4655]" />
            <h2 className="font-condensed font-bold text-xs tracking-[0.22em] text-[#FF4655] uppercase">
              LOKASI ACARA
            </h2>
            <span className="h-px flex-1 bg-[#0F1923]/15" />
          </div>

          <div className="tactical-wipe-card relative border-2 border-[#0F1923] bg-[#0F1923] text-white overflow-hidden shadow-2xl valo-chamfer">
            {/* Top Bar Recon Dossier */}
            <div className="bg-[#0F1923] border-b border-white/10 px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-[#00E5FF] animate-spin-slow" />
                <span className="font-condensed font-bold text-xs tracking-[0.2em] text-white uppercase">
                  SEKTOR: SMAN 1 BANTUL • RUANG PRINGGODANI
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-[#00E5FF] border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-2 py-0.5 uppercase tracking-wider font-semibold">
                  STATUS: TERBUKA
                </span>
                <span className="hidden sm:inline font-mono text-[10px] text-[#0F1923] bg-[#ECE8E1] font-bold px-2 py-0.5 uppercase tracking-wider">
                  MARKAS BESAR
                </span>
              </div>
            </div>

            {/* Split Screen Showcase: Foto Sekolah + Blueprint Denah */}
            <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[320px] lg:min-h-[380px]">
              {/* Foto Utama Sekolah (Tampil utuh, bersih dari overlay tulisan penutup) */}
              <div className="lg:col-span-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0F1923]">
                {/* Frame Foto Utama 100% Bersih dengan Rasio Terkunci 16:9 */}
                <div className="relative aspect-[16/9] w-full overflow-hidden group">
                  <div ref={schoolPhotoRef} className="relative w-full h-full">
                    <Image
                      src={
                        useFallbackPhoto
                          ? "/images/valorant/map-ascent-splash.png"
                          : schoolPhotoSrc
                      }
                      alt="Foto Udara SMA Negeri 1 Bantul"
                      fill
                      sizes="(max-width: 1024px) 100vw, 65vw"
                      className="object-cover group-hover:scale-102 transition-transform duration-700"
                      priority
                      onError={() => setUseFallbackPhoto(true)}
                    />
                  </div>

                  {/* Corner Accents Minimalis Tanpa Menutupi Foto */}
                  <div className="absolute top-3 right-3 pointer-events-none opacity-40">
                    <div className="w-8 h-8 border-t border-r border-[#00E5FF]" />
                  </div>
                  <div className="absolute bottom-3 left-3 pointer-events-none opacity-40">
                    <div className="w-8 h-8 border-b border-l border-[#00E5FF]" />
                  </div>

                  {/* 3 Pin Taktis Interaktif di Atas Foto Udara */}
                  {VENUE_PINS.map((pin) => {
                    const isSelected = activePinCode === pin.code;
                    return (
                      <button
                        key={pin.code}
                        type="button"
                        onClick={() => setActivePinCode(pin.code)}
                        aria-label={`Pilih pin ${pin.pinLabel}: ${pin.title}`}
                        aria-pressed={isSelected}
                        className={`absolute ${pin.positionClass} -translate-x-1/2 -translate-y-1/2 z-10 min-w-[44px] min-h-[44px] flex flex-col items-center justify-center cursor-pointer group/pin focus:outline-hidden`}
                      >
                        <span
                          className={`relative w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center bg-[#0F1923]/90 border-2 shadow-lg transition-transform group-hover/pin:scale-110`}
                          style={{ borderColor: pin.color }}
                        >
                          <span
                            className={`absolute inline-flex h-full w-full rounded-full opacity-55 animate-ping ${pin.dotClass}`}
                          />
                          <span
                            className={`relative inline-flex rounded-full h-2.5 w-2.5 ${pin.dotClass}`}
                          />
                        </span>
                        <span
                          className={`absolute ${pin.labelOffsetClass} font-mono font-bold text-[10px] leading-none px-1.5 py-0.5 border shadow-md whitespace-nowrap pointer-events-none ${
                            isSelected
                              ? pin.badgeClass
                              : "border-white/25 bg-[#0F1923]/95 text-white"
                          }`}
                        >
                          {pin.pinLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Baris Pill Pemilih Cepat Sejajar 1 Baris & 1 Kotak Detail Aktif */}
                <div className="p-3.5 bg-[#14202C] border-t border-white/10 space-y-2.5">
                  <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                    {VENUE_PINS.map((pin) => {
                      const isSelected = activePinCode === pin.code;
                      return (
                        <motion.button
                          key={pin.code}
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          transition={{ type: "spring", stiffness: 420, damping: 28 }}
                          onClick={() => setActivePinCode(pin.code)}
                          className={`min-h-[44px] px-1.5 sm:px-3 py-2 border font-mono font-bold text-[10px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 sm:gap-2 transition-colors cursor-pointer ${
                            isSelected
                              ? `${pin.pillActiveClass} shadow-sm`
                              : "bg-[#0F1923]/50 border-white/15 text-white/65 hover:text-white hover:border-white/30"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${pin.dotClass}`}
                          />
                          <span className="whitespace-nowrap">{pin.pillLabel}</span>
                        </motion.button>
                      );
                    })}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePin.code}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="p-3 bg-[#0F1923] border border-white/15 border-l-4 flex items-start gap-2.5"
                      style={{ borderLeftColor: activePin.color }}
                    >
                      <span
                        className={`font-mono font-bold text-xs px-1.5 py-0.5 shrink-0 ${activePin.badgeClass}`}
                      >
                        {activePin.code}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-condensed font-bold text-xs sm:text-sm tracking-wider text-white uppercase truncate">
                          {activePin.title}
                        </p>
                        <p className="font-sans text-xs text-white/75 leading-snug mt-0.5">
                          {activePin.subtitle}
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Blueprint Denah Sekolah & Info Venue */}
              <div className="lg:col-span-4 p-6 bg-[#0F1923] flex flex-col justify-between space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="font-condensed font-bold text-xs tracking-[0.18em] text-[#00E5FF] uppercase">
                      DENAH SEKOLAH
                    </span>
                    <span className="font-mono text-[10px] text-[#FF4655]">
                      RUANG PRINGGODANI
                    </span>
                  </div>

                  {/* Blueprint Denah Container / Slot Placeholder */}
                  {schoolBlueprintSrc && !useFallbackBlueprint ? (
                    <button
                      type="button"
                      onClick={() => {
                        setBlueprintZoom(1);
                        setIsBlueprintOpen(true);
                      }}
                      className="w-full bg-[#14202C] border border-[#00E5FF]/35 hover:border-[#00E5FF] p-2.5 flex flex-col items-center gap-2 transition-colors cursor-pointer group/denah text-left"
                      aria-label="Perbesar denah sekolah SMA Negeri 1 Bantul"
                    >
                      <div className="w-full overflow-hidden bg-[#0F1923] border border-white/10">
                        <Image
                          src={schoolBlueprintSrc}
                          alt="Denah Sekolah SMA Negeri 1 Bantul"
                          width={800}
                          height={600}
                          className="w-full h-auto object-contain group-hover/denah:scale-[1.02] transition-transform duration-300"
                          onError={() => setUseFallbackBlueprint(true)}
                        />
                      </div>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#00E5FF] uppercase tracking-wider whitespace-nowrap">
                        <ZoomIn className="h-3.5 w-3.5 shrink-0" />
                        <span>Ketuk denah untuk memperbesar</span>
                      </span>
                    </button>
                  ) : (
                    /* Placeholder Radar Taktis Rapi */
                    <div className="relative w-full aspect-square max-w-[180px] mx-auto bg-[#14202C] border border-[#00E5FF]/40 p-3 flex flex-col items-center justify-center text-center overflow-hidden valo-chamfer-sm group">
                      <Image
                        src="/images/valorant/map-ascent-minimap.png"
                        alt="Tactical Radar Grid"
                        fill
                        sizes="180px"
                        className="object-contain filter invert opacity-20 p-2 pointer-events-none group-hover:scale-105 transition-transform duration-500"
                      />

                      <div className="relative z-10 flex flex-col items-center justify-center space-y-2 p-1">
                        <div className="relative w-8 h-8 flex items-center justify-center">
                          <span className="absolute inset-0 rounded-full border border-[#00E5FF]/40 animate-ping opacity-60" />
                          <span className="relative w-2.5 h-2.5 rounded-full bg-[#00E5FF]/40 border border-[#00E5FF]" />
                        </div>

                        <span className="font-mono text-[10px] text-white/90 bg-[#0F1923]/90 border border-white/15 px-2.5 py-1 rounded-none block">
                          DENAH LOKASI • SEGERA TERSEDIA
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Alamat Resmi & Waktu */}
                  <div className="space-y-2 pt-1 font-condensed">
                    <div>
                      <span className="text-[10px] tracking-[0.2em] text-white/50 uppercase block">
                        LOKASI RESMI
                      </span>
                      <p className="font-bold text-base text-white tracking-wide">
                        {eventLocation}
                      </p>
                      <p className="text-xs text-white/80 font-sans">
                        Jl. KHA Wakhid Hasyim 99, Bantul
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] tracking-[0.2em] text-white/50 uppercase block">
                        WAKTU OPERASIONAL
                      </span>
                      <p className="font-bold text-sm text-[#FF4655] tracking-wide">
                        {eventDateDisplay} • {eventTimeDisplay}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Koordinat Akurat SMA Negeri 1 Bantul */}
                <div className="pt-2 border-t border-white/10 flex items-center justify-between font-mono text-[10px] text-white/60">
                  <span>COORD: 07°53&apos;33&quot;S 110°19&apos;58&quot;E</span>
                  <span className="text-[#00E5FF]">BANTUL</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── BAGIAN BAWAH: SUSUNAN ACARA & STICKY HUMAS CARD ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Kolom Kiri: Susunan Acara (Rundown) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="section-title-reveal flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <span className="w-8 h-[2px] bg-[#FF4655]" />
                <h2 className="font-display font-bold uppercase text-2xl sm:text-3xl text-[#0F1923] tracking-wide">
                  SUSUNAN ACARA
                </h2>
              </div>
              <span className="font-mono text-xs text-[#0F1923]/60 font-semibold">
                TOTAL: {rundown.length} SESI
              </span>
            </div>

            <div
              ref={timelineRef}
              className="space-y-0 divide-y divide-[#0F1923]/15 border-y border-[#0F1923]/20"
            >
              {baseRundown.map((item, idx) => renderRundownRow(item, idx))}

              <AnimatePresence initial={false}>
                {isExpanded && extraRundown.length > 0 && (
                  <motion.div
                    key="extra-rundown"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 28 }}
                    className="overflow-hidden divide-y divide-[#0F1923]/15"
                  >
                    {extraRundown.map((item, idx) =>
                      renderRundownRow(item, idx + 5)
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Catatan Jadwal Tentatif */}
            <div className="flex items-start gap-2.5 px-3.5 py-2.5 bg-[#0F1923]/5 border border-[#0F1923]/15 text-[#0F1923]/80">
              <Info className="h-4 w-4 text-[#FF4655] shrink-0 mt-0.5" />
              <p className="font-sans text-xs leading-relaxed">
                Catatan: Waktu dan susunan acara bersifat tentatif serta dapat berubah sewaktu-waktu menyesuaikan kondisi di lapangan.
              </p>
            </div>

            {/* Tombol Buka/Tutup Rundown Panjang */}
            {rundown.length > 5 && (
              <div className="pt-2 flex justify-center">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 420, damping: 28 }}
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="min-h-[44px] px-6 py-2.5 border-2 border-[#0F1923] bg-white hover:bg-[#0F1923] text-[#0F1923] hover:text-white font-condensed font-bold text-xs uppercase tracking-[0.18em] transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  {isExpanded ? (
                    <>
                      <span>TUTUP JADWAL LENGKAP</span>
                      <ChevronUp className="h-4 w-4 shrink-0" />
                    </>
                  ) : (
                    <>
                      <span>LIHAT SELURUH JADWAL (+{hiddenCount} SESI)</span>
                      <ChevronDown className="h-4 w-4 shrink-0" />
                    </>
                  )}
                </motion.button>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Sticky Humas Card (Desktop Only) */}
          <div className="hidden lg:block lg:col-span-4 sticky top-24">
            <HumasContactCard
              contactName={contactName}
              contactWhatsapp={contactWhatsapp}
            />
          </div>
        </div>
      </div>

      {/* Modal Lightbox Pembesar Denah Sekolah */}
      {isBlueprintOpen &&
        schoolBlueprintSrc &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pratinjau Denah Sekolah SMA Negeri 1 Bantul"
            onClick={() => {
              setIsBlueprintOpen(false);
              setBlueprintZoom(1);
            }}
            className="fixed inset-0 z-50 bg-[#0F1923]/95 backdrop-blur-md flex flex-col items-center justify-center p-4 overscroll-contain"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl max-h-[92vh] flex flex-col gap-3"
            >
              {/* Header Kontrol Modal */}
              <div className="flex items-center justify-between gap-2 bg-[#14202C] border border-white/15 px-3.5 py-2.5">
                <span className="font-condensed font-bold text-xs sm:text-sm tracking-[0.16em] text-[#00E5FF] uppercase truncate">
                  DENAH SMAN 1 BANTUL • RUANG PRINGGODANI
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setBlueprintZoom((prev) => (prev > 1 ? 1 : 1.75))
                    }
                    className="min-h-[44px] min-w-[44px] px-3 py-2 border border-[#00E5FF]/50 bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 text-[#00E5FF] font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {blueprintZoom > 1 ? (
                      <>
                        <ZoomOut className="h-4 w-4 shrink-0" />
                        <span>{blueprintZoom}X</span>
                      </>
                    ) : (
                      <>
                        <ZoomIn className="h-4 w-4 shrink-0" />
                        <span>1X</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsBlueprintOpen(false);
                      setBlueprintZoom(1);
                    }}
                    className="min-h-[44px] min-w-[44px] px-3.5 py-2 bg-[#FF4655] hover:bg-[#e03543] text-white font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <X className="h-4 w-4 shrink-0" />
                    <span>Tutup</span>
                  </button>
                </div>
              </div>

              {/* Wadah Gambar Scrollable untuk Zoom & Pan */}
              <div
                ref={blueprintScrollRef}
                onMouseDown={(e) => {
                  if (blueprintZoom <= 1 || !blueprintScrollRef.current) return;
                  isPanningRef.current = true;
                  panStartRef.current = {
                    x: e.clientX,
                    y: e.clientY,
                    scrollLeft: blueprintScrollRef.current.scrollLeft,
                    scrollTop: blueprintScrollRef.current.scrollTop,
                  };
                }}
                onMouseMove={(e) => {
                  if (!isPanningRef.current || !blueprintScrollRef.current) return;
                  e.preventDefault();
                  const dx = e.clientX - panStartRef.current.x;
                  const dy = e.clientY - panStartRef.current.y;
                  blueprintScrollRef.current.scrollLeft =
                    panStartRef.current.scrollLeft - dx;
                  blueprintScrollRef.current.scrollTop =
                    panStartRef.current.scrollTop - dy;
                }}
                onMouseUp={() => {
                  isPanningRef.current = false;
                }}
                onMouseLeave={() => {
                  isPanningRef.current = false;
                }}
                className={`flex-1 overflow-auto overscroll-contain bg-[#0F1923] border border-white/15 p-2 sm:p-4 select-none ${
                  blueprintZoom > 1 ? "cursor-grab active:cursor-grabbing" : ""
                }`}
              >
                <div
                  style={{ width: `${blueprintZoom * 100}%` }}
                  className="max-w-none mx-auto transition-[width] duration-150 ease-out"
                >
                  <Image
                    src={schoolBlueprintSrc}
                    alt="Denah Lengkap Sekolah SMA Negeri 1 Bantul"
                    width={1600}
                    height={1200}
                    draggable={false}
                    className="w-full h-auto object-contain pointer-events-none"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
