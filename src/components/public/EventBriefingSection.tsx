"use client";

import React, { useRef, useState, useEffect } from "react";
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
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EVENT_DEFAULTS } from "@/lib/constants";

export interface RundownItem {
  time: string;
  title: string;
  description: string;
}

type VenuePinCode = "A" | "P" | "R";

interface VenuePin {
  code: VenuePinCode;
  title: string;
  subtitle: string;
  color: string;
  dotClass: string;
  badgeClass: string;
  positionClass: string;
}

const VENUE_PINS: VenuePin[] = [
  {
    code: "A",
    title: "SITE A • RUANG YUDISTIRA",
    subtitle: "Gedung Utama Lantai 2 — area tengah-depan gedung utama.",
    color: "#FF4655",
    dotClass: "bg-[#FF4655]",
    badgeClass: "border-[#FF4655] bg-[#FF4655] text-white",
    positionClass: "top-[36%] left-[44%]",
  },
  {
    code: "P",
    title: "SPAWN • PARKIR DALAM SEKOLAH",
    subtitle: "Area halaman/parkir sisi timur/kanan dalam gerbang.",
    color: "#10B981",
    dotClass: "bg-[#10B981]",
    badgeClass: "border-[#10B981] bg-[#10B981] text-[#0F1923]",
    positionClass: "top-[56%] left-[76%]",
  },
  {
    code: "R",
    title: "CHECKPOINT • MEJA REGISTRASI",
    subtitle: "Teras lobi depan gedung utama sebelum naik ke Ruang Yudistira.",
    color: "#00E5FF",
    dotClass: "bg-[#00E5FF]",
    badgeClass: "border-[#00E5FF] bg-[#00E5FF] text-[#0F1923]",
    positionClass: "top-[62%] left-[48%]",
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
  schoolBlueprintSrc = null,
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

  const cleanContactWhatsapp = contactWhatsapp.replace(/\D/g, "");
  const waUrl = `https://wa.me/${cleanContactWhatsapp}?text=${encodeURIComponent(
    "Halo Humas Saba ExploIT, saya ingin bertanya terkait acara Musyawarah Besar (Mubes) 2026..."
  )}`;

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
      // 3. Subtle scale reveal untuk foto udara SMA Negeri 1 Bantul
      if (schoolPhotoRef.current) {
        gsap.fromTo(
          schoolPhotoRef.current,
          { scale: 1.06 },
          {
            scale: 1,
            duration: 0.9,
            ease: "power2.out",
            scrollTrigger: {
              trigger: schoolPhotoRef.current,
              start: "top 85%",
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const baseRundown = rundown.slice(0, 6);
  const extraRundown = rundown.slice(6);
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

          <div className="relative border-2 border-[#0F1923] bg-[#0F1923] text-white overflow-hidden shadow-2xl valo-chamfer">
            {/* Top Bar Recon Dossier */}
            <div className="bg-[#0F1923] border-b border-white/10 px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-[#00E5FF] animate-spin-slow" />
                <span className="font-condensed font-bold text-xs tracking-[0.2em] text-white uppercase">
                  SEKTOR: SMAN 1 BANTUL • RUANG YUDISTIRA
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
                {/* Frame Foto Utama 100% Bersih */}
                <div className="relative w-full h-[240px] sm:h-[300px] lg:h-[340px] overflow-hidden group">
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
                        aria-label={`Pilih pin ${pin.code}: ${pin.title}`}
                        aria-pressed={isSelected}
                        className={`absolute ${pin.positionClass} -translate-x-1/2 -translate-y-1/2 z-10 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer group/pin focus:outline-hidden`}
                      >
                        <span className="relative flex items-center gap-1.5 px-2 py-1 bg-[#0F1923]/90 border border-white/25 backdrop-blur-xs shadow-lg transition-transform group-hover/pin:scale-105">
                          <span className="relative flex h-2.5 w-2.5 shrink-0">
                            <span
                              className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${pin.dotClass}`}
                            />
                            <span
                              className={`relative inline-flex rounded-full h-2.5 w-2.5 ${pin.dotClass}`}
                            />
                          </span>
                          <span
                            className={`font-mono font-bold text-[11px] leading-none px-1 py-0.5 border ${
                              isSelected
                                ? pin.badgeClass
                                : "border-white/20 bg-white/10 text-white"
                            }`}
                          >
                            {pin.code}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Baris Pill Pemilih Cepat (A, P, R) & 1 Kotak Detail Aktif */}
                <div className="p-3.5 bg-[#14202C] border-t border-white/10 space-y-2.5">
                  <div className="flex items-center gap-2">
                    {VENUE_PINS.map((pin) => {
                      const isSelected = activePinCode === pin.code;
                      return (
                        <motion.button
                          key={pin.code}
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          transition={{ type: "spring", stiffness: 420, damping: 28 }}
                          onClick={() => setActivePinCode(pin.code)}
                          className={`min-h-[44px] px-3.5 py-2 border font-mono font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-[#0F1923] border-white/50 text-white shadow-sm"
                              : "bg-[#0F1923]/50 border-white/15 text-white/65 hover:text-white hover:border-white/30"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${pin.dotClass}`}
                          />
                          <span className="whitespace-nowrap">PIN {pin.code}</span>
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
                      RUANG YUDISTIRA
                    </span>
                  </div>

                  {/* Blueprint Denah Container / Slot Placeholder */}
                  {schoolBlueprintSrc && !useFallbackBlueprint ? (
                    <div className="relative w-full aspect-square max-w-[180px] mx-auto bg-[#14202C] border border-[#00E5FF]/30 p-2 flex items-center justify-center">
                      <Image
                        src={schoolBlueprintSrc}
                        alt="Denah Blueprint SMAN 1 Bantul"
                        fill
                        sizes="180px"
                        className="object-contain filter invert opacity-90 p-1"
                        onError={() => setUseFallbackBlueprint(true)}
                      />
                    </div>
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
                      renderRundownRow(item, idx + 6)
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Tombol Buka/Tutup Rundown Panjang */}
            {rundown.length > 6 && (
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

          {/* Kolom Kanan: Sticky Humas Card */}
          <div className="lg:col-span-4 sticky top-24">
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
                <MessageSquare className="h-5 w-5 text-[#FF4655]" />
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
                  +{cleanContactWhatsapp}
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
                  <span>HUBUNGI VIA WHATSAPP</span>
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </span>
              </motion.a>

              <div className="p-3 bg-[#0F1923] border border-white/10 text-[11px] text-white/50 leading-tight font-sans">
                Layanan informasi aktif setiap hari pukul 08.00 – 21.00 WIB.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
