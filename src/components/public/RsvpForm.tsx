"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import confetti from "canvas-confetti";
import {
  Lock,
  MessageSquare,
  AlertTriangle,
  Info,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Ticket,
  ChevronDown,
  Check,
  Landmark,
  QrCode,
  Banknote,
} from "lucide-react";
import { toast } from "@/components/ui/Toast";
import { registerParticipantAction } from "@/actions/registration.actions";
import { type PaymentMethod } from "@/lib/payment";
import {
  DIVISIONS,
  PUBLIC_GENERATIONS,
  EVENT_DEFAULTS,
  type Division,
  type PublicGeneration,
} from "@/lib/constants";

interface RsvpFormProps {
  isRegistrationOpen?: boolean;
  entryFeeLabel?: string;
  entryFeeAmount?: string;
}

export function RsvpForm({
  isRegistrationOpen = true,
  entryFeeLabel = EVENT_DEFAULTS.entryFeeLabel,
  entryFeeAmount = EVENT_DEFAULTS.entryFeeAmount,
}: RsvpFormProps) {
  const router = useRouter();
  const rsvpSectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [division, setDivision] = useState<Division | "">("");
  const [generation, setGeneration] = useState<PublicGeneration | "">("");
  const [message, setMessage] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("ONSITE");
  const [websiteUrl, setWebsiteUrl] = useState("");

  // Custom Dropdown State
  const [isGenDropdownOpen, setIsGenDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tutup dropdown saat klik di luar area atau menekan Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsGenDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsGenDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Tactical Clip-Path Wipe Reveal untuk seksi RSVP
  useEffect(() => {
    if (typeof window === "undefined" || !rsvpSectionRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".rsvp-wipe-reveal",
        { clipPath: "inset(0 0 12% 0)", y: 24, opacity: 0 },
        {
          clipPath: "inset(0 0 0% 0)",
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: rsvpSectionRef.current,
            start: "top 82%",
          },
        }
      );
    }, rsvpSectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    if (!division) {
      setFieldErrors((prev) => ({
        ...prev,
        division: ["Silakan pilih salah satu divisi"],
      }));
      toast.error("Pilih divisi Anda terlebih dahulu.");
      return;
    }

    if (!generation) {
      setFieldErrors((prev) => ({
        ...prev,
        generation: ["Silakan pilih generasi Anda"],
      }));
      toast.error("Pilih generasi Anda terlebih dahulu.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await registerParticipantAction({
        fullName,
        whatsapp,
        division,
        generation,
        message,
        isAnonymous,
        paymentMethod,
        website_url: websiteUrl,
      });

      if (!response.success) {
        toast.error(response.error);
        if (response.fieldErrors) {
          setFieldErrors(response.fieldErrors);
        }
        setIsSubmitting(false);
        return;
      }

      // Deteksi nomor WhatsApp yang sudah pernah terdaftar sebelumnya
      if (response.data.isExisting) {
        toast.info(
          "Tiket Ditemukan",
          response.data.whatsappResent
            ? `Nomor WhatsApp ini sudah terdaftar atas nama ${response.data.existingName ?? "peserta"} (${response.data.ticketCode}). Tautan E-Ticket telah dikirim ulang ke WhatsApp Anda.`
            : `Nomor WhatsApp ini sudah terdaftar atas nama ${response.data.existingName ?? "peserta"} (${response.data.ticketCode}). Mengalihkan ke E-Ticket Anda...`,
          5000
        );
        router.push(`/tiket/${response.data.ticketCode}?existing=1`);
        return;
      }

      toast.success(response.message);
      try {
        confetti({
          particleCount: 65,
          spread: 70,
          origin: { y: 0.7 },
          colors: ["#FF4655", "#00E5FF", "#ECE8E1"],
          disableForReducedMotion: true,
        });
      } catch {
        // Abaikan jika canvas confetti tidak didukung
      }
      router.push(`/tiket/${response.data.ticketCode}`);
    } catch (err) {
      console.error("[RSVP Form Error]:", err);
      toast.error("Terjadi kegagalan jaringan saat mengirim data. Coba lagi.");
      setIsSubmitting(false);
    }
  };

  if (!isRegistrationOpen) {
    return (
      <section id="rsvp-section" className="relative bg-[#0F1923] text-white py-16 scroll-mt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-8">
            <span className="w-8 h-[2px] bg-[#FF4655]" />
            <h2 className="font-condensed font-bold text-xs tracking-[0.22em] text-[#FF4655] uppercase">
              KONFIRMASI KEHADIRAN
            </h2>
          </div>

          <div className="border border-edge-strong bg-[#14202C] p-8 sm:p-12 valo-chamfer text-center space-y-4">
            <div className="flex justify-center">
              <Lock className="h-12 w-12 text-[#FF4655]" />
            </div>
            <h3 className="font-display font-bold uppercase text-2xl sm:text-3xl text-white tracking-wide">
              PENDAFTARAN ONLINE TELAH DITUTUP
            </h3>
            <p className="font-sans text-sm text-ink-muted leading-relaxed max-w-xl mx-auto">
              Pendaftaran online ditutup. Silakan datang langsung ke Ruang Pringgodani SMAN 1 Bantul pada hari-H untuk registrasi On-The-Spot (OTS).
            </p>
          </div>
        </div>
      </section>
    );
  }

  // Live Card Preview Derived States
  const previewName = fullName.trim() || "AGENT CALLSIGN";
  const previewDivision = division || "UNASSIGNED DIV";

  // Penentuan status keanggotaan otomatis
  const isMemberActive =
    generation === "Gen 19" || generation === "Gen 20" || generation === "Gen 21";
  const memberStatusBadge = generation
    ? isMemberActive
      ? "ANGGOTA AKTIF"
      : "ALUMNI"
    : "BELUM DIPILIH";

  return (
    <section
      id="rsvp-section"
      ref={rsvpSectionRef}
      className="relative bg-[#0F1923] text-white py-16 sm:py-24 scroll-mt-20 border-t border-edge/80"
    >
      <div className="rsvp-wipe-reveal max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex items-center gap-3">
          <span className="w-8 h-[2px] bg-[#FF4655]" />
          <h2 className="font-condensed font-bold text-xs tracking-[0.22em] text-[#FF4655] uppercase">
            KONFIRMASI KEHADIRAN
          </h2>
          <span className="h-px flex-1 bg-edge/60" />
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* ════ KOLOM KIRI (STICKY): LIVE PLAYER CARD PREVIEW ════ */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-condensed font-bold text-xs tracking-[0.16em] text-ink-muted uppercase">
                LIVE PLAYER CARD PREVIEW
              </span>
              <span className="font-mono text-[10px] text-brand tracking-widest uppercase flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                REAL-TIME SYNC
              </span>
            </div>

            {/* Mobile Compact Horizontal Player Card (< md) */}
            <div className="relative flex md:hidden items-center gap-3 p-3.5 bg-[#0F1923] border-2 border-edge border-l-4 border-l-[#FF4655] valo-chamfer-sm shadow-lg select-none overflow-hidden">
              {/* Lapisan Gambar Peta Taktis + Overlay Gelap Pekat + Grid */}
              <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
                <Image
                  src="/images/valorant/map-ascent-splash.png"
                  alt=""
                  fill
                  sizes="400px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-[#0F1923]/82" />
                <div className="absolute inset-0 valo-tactical-grid opacity-40" />
              </div>

              <div className="relative z-10 w-11 h-11 rounded-full border-2 border-[#FF4655] bg-[#0F1923]/80 flex items-center justify-center shrink-0 shadow-md">
                <ShieldCheck className="w-5 h-5 text-[#FF4655]" />
              </div>

              <div className="relative z-10 min-w-0 flex-1 space-y-1">
                <span className="font-display font-bold uppercase text-base text-white tracking-wide block whitespace-nowrap truncate drop-shadow-xs">
                  {previewName}
                </span>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="px-1.5 py-0.5 bg-[#FF4655]/25 border border-[#FF4655]/60 font-condensed font-bold text-[10px] uppercase text-[#FF4655] tracking-wider whitespace-nowrap truncate">
                    {previewDivision}
                  </span>
                  <span className="px-1.5 py-0.5 bg-white/10 border border-white/25 font-condensed font-bold text-[10px] uppercase text-white tracking-wider whitespace-nowrap truncate">
                    {generation ? generation : "STANDBY"}
                  </span>
                </div>
              </div>

              <div className="relative z-10 shrink-0 text-right space-y-1">
                <span className="font-mono font-bold text-[10px] text-[#FF4655] tracking-wider bg-[#0F1923]/80 px-1.5 py-0.5 border border-[#FF4655]/50 block whitespace-nowrap">
                  SE-MUBES-XXX
                </span>
                <span className="font-mono font-bold text-xs text-[#00E5FF] tracking-wider tabular-nums block whitespace-nowrap">
                  {entryFeeAmount}
                </span>
              </div>
            </div>

            {/* Desktop Full Vertical Tactical Player Card (>= md) */}
            <div className="hidden md:flex relative w-full aspect-[9/14] max-w-[340px] mx-auto bg-[#0F1923] border-2 border-edge border-l-4 border-l-[#FF4655] hover:border-brand/60 transition-colors valo-chamfer overflow-hidden shadow-2xl flex-col justify-between p-5 select-none">
              {/* Card Background Texture */}
              <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
                <Image
                  src="/images/valorant/map-ascent-splash.png"
                  alt=""
                  fill
                  sizes="340px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-[#0F1923]/82" />
                <div className="absolute inset-0 valo-tactical-grid opacity-35" />
              </div>

              {/* Decorative Corner Ticks */}
              <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#FF4655]" />
              <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#FF4655]" />
              <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-white/40" />
              <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-white/40" />

              {/* Top Card HUD: Event Tag + Sequence Placeholder */}
              <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
                  <span className="font-condensed font-bold text-xs tracking-wider text-white uppercase">
                    MUBES 2026
                  </span>
                </div>
                <span className="font-mono font-bold text-xs text-[#FF4655] tracking-widest bg-black/40 px-2 py-0.5 border border-[#FF4655]/40">
                  SE-MUBES-XXX
                </span>
              </div>

              {/* Middle Section: Player Identity */}
              <div className="relative z-10 my-auto flex flex-col items-center justify-center text-center space-y-3 py-6">
                <div className="relative w-20 h-20 rounded-full border-2 border-[#FF4655] bg-black/60 flex items-center justify-center shadow-lg">
                  <ShieldCheck className="w-10 h-10 text-[#FF4655]" />
                </div>

                <div className="space-y-1.5 w-full px-2">
                  <span className="font-display font-bold uppercase text-2xl sm:text-3xl text-white tracking-wide block truncate drop-shadow-md">
                    {previewName}
                  </span>

                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 bg-[#FF4655]/20 border border-[#FF4655]/50 font-condensed font-bold text-xs uppercase text-[#FF4655] tracking-wider">
                      {previewDivision}
                    </span>
                    <span className="px-2 py-0.5 bg-white/10 border border-white/20 font-condensed font-bold text-xs uppercase text-white/90 tracking-wider">
                      {generation ? generation : "GENERASI STANDBY"}
                    </span>
                  </div>

                  {/* Badge Status Keanggotaan Otomatis */}
                  <div className="pt-1 flex items-center justify-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 font-condensed font-bold text-[11px] tracking-wider uppercase border ${
                        !generation
                          ? "bg-white/5 border-white/20 text-white/50"
                          : isMemberActive
                          ? "bg-[#00E5FF]/15 border-[#00E5FF]/50 text-[#00E5FF]"
                          : "bg-[#ECE8E1]/15 border-[#ECE8E1]/40 text-[#ECE8E1]"
                      }`}
                    >
                      {memberStatusBadge}
                    </span>
                    <span className="px-2 py-0.5 bg-[#00E5FF]/10 border border-[#00E5FF]/40 font-mono text-[10px] text-[#00E5FF] font-semibold tracking-wider uppercase">
                      {entryFeeAmount}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Card HUD: Live Verification Status */}
              <div className="relative z-10 border-t border-white/10 pt-3 space-y-1.5 font-mono text-[10px]">
                <div className="flex items-center justify-between text-white/60">
                  <span>STATUS ANGGOTA:</span>
                  <span
                    className={`font-bold tracking-wider ${
                      !generation
                        ? "text-white/40"
                        : isMemberActive
                        ? "text-[#00E5FF]"
                        : "text-[#ECE8E1]"
                    }`}
                  >
                    {memberStatusBadge}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">VERIFIKASI:</span>
                  <span className="text-status-ok font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    SIAP DIDAFTARKAN
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ════ KOLOM KANAN: FORMULIR KEHADIRAN ════ */}
          <div className="relative overflow-hidden lg:col-span-7 border border-edge bg-[#14202C] valo-chamfer p-6 sm:p-10 space-y-8 shadow-xl">
            {/* Laser Border Lock-In Sweep (1x saat masuk viewport) */}
            {!shouldReduceMotion && (
              <motion.div
                aria-hidden="true"
                initial={{ x: "-100%", opacity: 0.95 }}
                whileInView={{ x: "100%", opacity: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] z-20"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, #FF4655, #00E5FF, transparent)",
                  boxShadow: "0 0 14px 2px rgba(0, 229, 255, 0.7)",
                }}
              />
            )}
            <div className="border-b border-edge/80 pb-4 space-y-1">
              <h3 className="font-display font-bold uppercase text-2xl sm:text-3xl text-white tracking-wide">
                FORMULIR KEHADIRAN
              </h3>
              <p className="font-sans text-xs sm:text-sm text-ink-muted leading-relaxed">
                Isi data berikut untuk mendapatkan E-Ticket resmi. Satu nomor WhatsApp hanya dapat didaftarkan satu kali.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 relative">
              {/* Honeypot Anti-Bot (Tersembunyi dari pengguna & screen reader) */}
              <div
                aria-hidden="true"
                className="absolute opacity-0 pointer-events-none h-0 w-0 overflow-hidden"
              >
                <label htmlFor="website_url">Website</label>
                <input
                  id="website_url"
                  name="website_url"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                />
              </div>

              {/* 1. Nama Lengkap */}
              <div className="space-y-2">
                <label
                  htmlFor="fullName"
                  className="block font-condensed font-bold text-xs tracking-[0.16em] text-white uppercase"
                >
                  NAMA LENGKAP <span className="text-[#FF4655]">*</span>
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Muhammad Fauzan"
                  className="w-full min-h-[44px] px-4 py-2.5 bg-[#0F1923] border border-edge hover:border-edge-strong focus:border-[#FF4655] focus:outline-hidden text-white font-sans text-sm transition-colors placeholder:text-ink-subtle"
                />
                {fieldErrors.fullName && (
                  <p className="font-sans text-xs text-[#FF4655] flex items-center gap-1 mt-1">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.fullName[0]}</span>
                  </p>
                )}
              </div>

              {/* 2. Nomor WhatsApp */}
              <div className="space-y-2">
                <label
                  htmlFor="whatsapp"
                  className="block font-condensed font-bold text-xs tracking-[0.16em] text-white uppercase"
                >
                  NOMOR WHATSAPP <span className="text-[#FF4655]">*</span>
                </label>
                <input
                  id="whatsapp"
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full min-h-[44px] px-4 py-2.5 bg-[#0F1923] border border-edge hover:border-edge-strong focus:border-[#FF4655] focus:outline-hidden text-white font-sans text-sm transition-colors placeholder:text-ink-subtle tabular-nums"
                />
                <p className="font-sans text-[11px] text-ink-muted flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5 text-ink-subtle shrink-0" />
                  <span>
                    Format Indonesia (08... / 628...). Tautan E-Ticket QR akan otomatis dikirimkan ke nomor ini.
                  </span>
                </p>
                {fieldErrors.whatsapp && (
                  <p className="font-sans text-xs text-[#FF4655] flex items-center gap-1 mt-1">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.whatsapp[0]}</span>
                  </p>
                )}
              </div>

              {/* 3. Pilihan Divisi */}
              <div className="space-y-2">
                <label className="block font-condensed font-bold text-xs tracking-[0.16em] text-white uppercase">
                  DIVISI SABA EXPLOIT <span className="text-[#FF4655]">*</span>
                </label>
                <div
                  role="radiogroup"
                  aria-label="Pilih Divisi"
                  className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
                >
                  {DIVISIONS.map((div) => {
                    const isSelected = division === div;
                    return (
                      <motion.button
                        key={div}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        whileTap={{ scale: 0.96 }}
                        transition={{ type: "spring", stiffness: 420, damping: 28 }}
                        onClick={() => setDivision(div)}
                        className={`min-h-[44px] relative px-3 py-2 text-xs font-condensed uppercase tracking-wider border transition-all text-left flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? "text-white font-bold border-brand"
                            : "bg-[#0F1923] border-edge text-ink-muted hover:text-white hover:border-edge-strong"
                        }`}
                      >
                        {isSelected && (
                          <motion.div
                            layoutId="activeDivisionHighlight"
                            className="absolute inset-0 bg-brand -z-0"
                            transition={{
                              type: "spring",
                              stiffness: 400,
                              damping: 35,
                            }}
                          />
                        )}
                        <span className="relative z-10 truncate">{div}</span>
                        {isSelected && (
                          <span className="relative z-10 h-1.5 w-1.5 rounded-full bg-white shrink-0 ml-1.5" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
                {fieldErrors.division && (
                  <p className="font-sans text-xs text-[#FF4655] flex items-center gap-1 mt-1">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.division[0]}</span>
                  </p>
                )}
              </div>

              {/* 4. Custom Dropdown Generasi Taktis (Tanpa Kata Cohort & Tanpa Teks Alumni/Aktif di Opsi) */}
              <div className="space-y-2" ref={dropdownRef}>
                <label
                  htmlFor="generation-trigger"
                  className="block font-condensed font-bold text-xs tracking-[0.16em] text-white uppercase"
                >
                  GENERASI <span className="text-[#FF4655]">*</span>
                </label>

                <div className="relative">
                  {/* Trigger Button */}
                  <button
                    id="generation-trigger"
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={isGenDropdownOpen}
                    onClick={() => setIsGenDropdownOpen((prev) => !prev)}
                    className={`w-full min-h-[44px] px-4 py-2.5 bg-[#0F1923] border text-left flex items-center justify-between transition-colors cursor-pointer ${
                      isGenDropdownOpen
                        ? "border-[#FF4655]"
                        : "border-[#2A3B4C] hover:border-edge-strong"
                    }`}
                  >
                    <span
                      className={`font-condensed font-semibold text-sm tracking-wider uppercase truncate ${
                        generation ? "text-white" : "text-ink-subtle"
                      }`}
                    >
                      {generation ? generation : "PILIH GENERASI ANDA"}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#FF4655] shrink-0 transition-transform duration-200 ${
                        isGenDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Panel Dropdown Menu */}
                  <AnimatePresence>
                    {isGenDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.15 }}
                        role="listbox"
                        className="absolute z-50 left-0 right-0 top-full mt-1 bg-[#131E2A] border border-[#2A3B4C] shadow-2xl max-h-60 overflow-y-auto divide-y divide-[#2A3B4C]/40"
                      >
                        {PUBLIC_GENERATIONS.map((gen) => {
                          const isSelected = generation === gen;
                          return (
                            <motion.button
                              key={gen}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                setGeneration(gen);
                                setIsGenDropdownOpen(false);
                              }}
                              className={`w-full min-h-[44px] px-4 py-2.5 text-left flex items-center justify-between transition-colors cursor-pointer font-condensed text-sm tracking-wider uppercase ${
                                isSelected
                                  ? "bg-brand/20 text-[#FF4655] font-bold"
                                  : "text-white/90 hover:bg-[#0F1923] hover:text-white"
                              }`}
                            >
                              <span>{gen}</span>
                              {isSelected && (
                                <Check className="h-4 w-4 text-[#FF4655] shrink-0" />
                              )}
                            </motion.button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {fieldErrors.generation && (
                  <p className="font-sans text-xs text-[#FF4655] flex items-center gap-1 mt-1">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.generation[0]}</span>
                  </p>
                )}
              </div>

              {/* 5. Pesan & Harapan untuk Mubes */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="message"
                    className="font-condensed font-bold text-xs tracking-[0.16em] text-white uppercase flex items-center gap-1.5"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-[#FF4655]" />
                    <span>PESAN & HARAPAN (OPSIONAL)</span>
                  </label>
                  <span className="font-mono text-[11px] text-ink-subtle tabular-nums">
                    {message.length}/300
                  </span>
                </div>
                <textarea
                  id="message"
                  rows={3}
                  maxLength={300}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tuliskan harapan atau kenangan berkesan selama di Saba ExploIT..."
                  className="w-full p-3 bg-[#0F1923] border border-edge hover:border-edge-strong focus:border-[#FF4655] focus:outline-hidden text-white font-sans text-sm leading-relaxed transition-colors placeholder:text-ink-subtle resize-none"
                />
                {fieldErrors.message && (
                  <p className="font-sans text-xs text-[#FF4655] flex items-center gap-1 mt-1">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.message[0]}</span>
                  </p>
                )}
              </div>

              {/* 6. Checkbox Anonimitas Pesan */}
              <div className="p-3.5 bg-[#0F1923] border border-edge">
                <label className="min-h-[44px] flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded-none accent-[#FF4655] border-edge cursor-pointer shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="font-condensed font-bold uppercase text-xs sm:text-sm text-white tracking-wide block">
                      KIRIM SEBAGAI ANONIM
                    </span>
                    <span className="font-sans text-xs text-ink-muted leading-relaxed block mt-0.5">
                      Pesan Anda di Wall of Messages akan ditampilkan sebagai{" "}
                      <strong className="text-white">Agent Rahasia</strong>. Identitas Anda tetap tercatat di sistem panitia.
                    </span>
                  </div>
                </label>
              </div>

              {/* 7. Pilihan Metode Pembayaran HTM (Rp 20.000 — Radiant Pass) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="font-condensed font-bold text-xs tracking-[0.16em] text-white uppercase flex items-center gap-1.5 min-w-0">
                    <Ticket className="h-3.5 w-3.5 text-[#00E5FF] shrink-0" />
                    <span className="truncate">
                      METODE PEMBAYARAN HTM ({entryFeeLabel} • {entryFeeAmount})
                    </span>
                  </label>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Pilih Metode Pembayaran HTM"
                  className="grid grid-cols-1 gap-2.5"
                >
                  {[
                    {
                      value: "TRANSFER" as const,
                      title: "Transfer Bank",
                      desc: "Transfer Rp 20.000 ke rekening panitia (nomor rekening & tombol salin tampil setelah daftar).",
                      Icon: Landmark,
                    },
                    {
                      value: "QRIS" as const,
                      title: "QRIS",
                      desc: "Scan kode QRIS panitia Rp 20.000 lewat m-banking atau e-wallet mana saja.",
                      Icon: QrCode,
                    },
                    {
                      value: "ONSITE" as const,
                      title: "Bayar Langsung Hari-H",
                      desc: "Bayar tunai Rp 20.000 saat registrasi ulang di Ruang Pringgodani.",
                      Icon: Banknote,
                    },
                  ].map(({ value, title, desc, Icon }) => {
                    const isSelected = paymentMethod === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setPaymentMethod(value)}
                        className={`min-h-[44px] w-full p-3.5 border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#FF4655]/12 border-[#FF4655] text-white"
                            : "bg-[#0F1923] border-edge text-ink-muted hover:border-edge-strong hover:text-white"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 mt-0.5 ${
                            isSelected ? "text-[#FF4655]" : "text-ink-subtle"
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-condensed font-bold uppercase text-xs sm:text-sm tracking-wide text-white truncate">
                              {title}
                            </span>
                            <span
                              className={`font-mono text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 ${
                                isSelected ? "text-[#FF4655]" : "text-ink-subtle"
                              }`}
                            >
                              {isSelected ? "TERPILIH" : "RP 20.000"}
                            </span>
                          </div>
                          <p className="font-sans text-xs text-ink-muted leading-relaxed mt-0.5">
                            {desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {fieldErrors.paymentMethod && (
                  <p className="font-sans text-xs text-[#FF4655] flex items-center gap-1 mt-1">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.paymentMethod[0]}</span>
                  </p>
                )}
              </div>

              {/* 8. Tombol Submit */}
              <div className="pt-2">
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 420, damping: 28 }}
                  className="riot-btn-frame w-full min-h-[52px] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <span className="riot-btn-inner flex items-center justify-center gap-2.5 text-base sm:text-lg">
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>MEMPROSES REGISTRASI...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-5 w-5" />
                        <span>KONFIRMASI & AMBIL E-TICKET</span>
                      </>
                    )}
                  </span>
                </motion.button>
                <p className="font-mono text-[11px] text-ink-subtle text-center mt-3">
                  SISTEM ANTI-DUPLIKASI: 1 NOMOR WHATSAPP = 1 TIKET
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
