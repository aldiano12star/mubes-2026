import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import fs from "node:fs";
import path from "node:path";
import QRCode from "qrcode";
import {
  Calendar,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { EVENT_DEFAULTS } from "@/lib/constants";
import { getPaymentStatusMeta } from "@/lib/payment";
import { TiltTicketCard } from "@/components/public/TiltTicketCard";
import { TicketActions } from "@/components/public/TicketActions";
import { TicketPaymentSlot } from "@/components/public/TicketPaymentSlot";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface TicketPageProps {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ existing?: string }>;
}

export async function generateMetadata({
  params,
}: TicketPageProps): Promise<Metadata> {
  const { code } = await params;
  const normalizedCode = decodeURIComponent(code).trim().toUpperCase();

  const participant = normalizedCode
    ? await prisma.participant.findUnique({
        where: { ticketCode: normalizedCode },
      })
    : null;

  if (!participant) {
    const fallbackTitle = `E-Ticket ${normalizedCode} — Mubes Saba ExploIT 2026`;
    const fallbackDescription =
      "Kartu E-Ticket Resmi Musyawarah Besar Saba ExploIT 2026 • Senin, 28 Desember 2026 • SMA Negeri 1 Bantul (Ruang Pringgodani).";

    return {
      title: fallbackTitle,
      description: fallbackDescription,
      openGraph: {
        title: fallbackTitle,
        description: fallbackDescription,
        type: "website",
        locale: "id_ID",
        siteName: "Mubes Saba ExploIT 2026",
      },
      twitter: {
        card: "summary_large_image",
        title: fallbackTitle,
        description: fallbackDescription,
      },
    };
  }

  const title = `E-Ticket ${participant.fullName} (${participant.ticketCode}) — Mubes Saba ExploIT 2026`;
  const description = `Tiket Resmi Peserta • ${participant.generation} • ${participant.division} | Senin, 28 Desember 2026 • SMA Negeri 1 Bantul (Ruang Pringgodani)`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `/tiket/${participant.ticketCode}`,
      type: "website",
      locale: "id_ID",
      siteName: "Mubes Saba ExploIT 2026",
      images: [
        {
          url: `/tiket/${participant.ticketCode}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `E-Ticket ${participant.fullName} (${participant.ticketCode})`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/tiket/${participant.ticketCode}/opengraph-image`],
    },
  };
}

export default async function TicketPage({
  params,
  searchParams,
}: TicketPageProps) {
  // 1. Next.js 16: Await async params & searchParams
  const [{ code }, { existing }] = await Promise.all([
    params,
    searchParams,
  ]);

  const normalizedCode = decodeURIComponent(code).trim().toUpperCase();

  if (!normalizedCode) {
    notFound();
  }

  // 2. Kueri data peserta dan pengaturan acara dari Neon PostgreSQL
  const [participant, settings] = await Promise.all([
    prisma.participant.findUnique({
      where: { ticketCode: normalizedCode },
    }),
    prisma.eventSettings.findUnique({
      where: { id: "default" },
    }),
  ]);

  if (!participant) {
    notFound();
  }

  const eventDateDisplay =
    settings?.eventDateDisplay ?? EVENT_DEFAULTS.eventDateDisplay;
  const eventTimeDisplay =
    settings?.eventTimeDisplay ?? EVENT_DEFAULTS.eventTimeDisplay;
  const eventLocation =
    settings?.eventLocation ?? EVENT_DEFAULTS.eventLocation;
  const eventSubtitle =
    settings?.eventSubtitle ?? EVENT_DEFAULTS.eventSubtitle;
  const entryFeeLabel =
    settings?.entryFeeLabel ?? EVENT_DEFAULTS.entryFeeLabel;
  const entryFeeAmount =
    settings?.entryFeeAmount ?? EVENT_DEFAULTS.entryFeeAmount;

  const isExisting = existing === "1";

  // 3. Generate QR Code kontras tinggi (modul hitam di atas bidang putih bersih)
  const qrDataUrl = await QRCode.toDataURL(participant.ticketCode, {
    width: 280,
    margin: 1,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
    errorCorrectionLevel: "M",
  });

  const paymentMeta = getPaymentStatusMeta(
    participant.paymentStatus,
    participant.paymentMethod
  );

  // Deteksi otomatis file QRIS statis panitia (qris-mubes.png / qris-mubes.jpg)
  const qrisCandidates = ["qris-mubes.png", "qris-mubes.jpg"] as const;
  const detectedQris = qrisCandidates.find((file) =>
    fs.existsSync(path.join(process.cwd(), "public", "images", file))
  );
  const qrisImageUrl = detectedQris ? `/images/${detectedQris}` : null;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 space-y-6 py-8">
      {/* ── HEADER HUD KOORDINAT ── */}
      <div className="flex items-center gap-3">
        <span className="w-8 h-[2px] bg-[#FF4655]" />
        <span className="font-condensed font-bold text-xs tracking-[0.22em] text-[#FF4655] uppercase">
          E-TICKET RESMI • MUBES 2026
        </span>
        <span className="h-px flex-1 bg-edge" />
      </div>

      {/* ── BANNER JIKA NOMOR WHATSAPP SUDAH PERNAH TERDAFTAR SEBELUMNYA ── */}
      {isExisting && (
        <div className="border border-amber-500/40 bg-amber-500/10 p-4 valo-chamfer-sm flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <h2 className="font-condensed font-bold uppercase text-sm sm:text-base text-amber-400 tracking-wide">
              NOMOR WHATSAPP SUDAH TERDAFTAR SEBELUMNYA
            </h2>
            <p className="font-sans text-xs text-ink-muted leading-relaxed mt-0.5">
              Nomor WhatsApp <strong className="text-white font-mono">+{participant.whatsapp}</strong> sudah terdaftar dalam sistem atas nama <strong className="text-white">{participant.fullName}</strong>. Menampilkan kartu E-Ticket resmi Anda yang telah tercatat.
            </p>
          </div>
        </div>
      )}

      {/* ── BANNER STATUS REGISTRASI / CHECK-IN ── */}
      {participant.isCheckedIn ? (
        <div className="border border-status-ok/40 bg-status-ok/10 p-4 valo-chamfer-sm flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-status-ok shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <h2 className="font-condensed font-bold uppercase text-sm sm:text-base text-status-ok tracking-wide">
              STATUS: TERVERIFIKASI HADIR
            </h2>
            <p className="font-sans text-xs text-ink-muted leading-relaxed mt-0.5">
              Peserta telah berhasil melakukan pemindaian kehadiran di meja registrasi Ruang Pringgodani
              {participant.checkedInAt && (
                <> pada pukul{" "}
                  <strong className="text-ink font-mono tabular-nums">
                    {new Intl.DateTimeFormat("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Asia/Jakarta",
                    }).format(new Date(participant.checkedInAt))} WIB
                  </strong>
                </>
              )}
              .
            </p>
          </div>
        </div>
      ) : (
        <div className="border border-edge bg-card p-4 valo-chamfer-sm flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-brand shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <h2 className="font-condensed font-bold uppercase text-sm sm:text-base text-ink tracking-wide">
              KONFIRMASI KEHADIRAN TERCATAT
            </h2>
            <p className="font-sans text-xs text-ink-muted leading-relaxed mt-0.5">
              {participant.lastWhatsappSentAt ? (
                <>
                  Pesan E-Ticket resmi telah dikirimkan ke nomor WhatsApp Anda (
                  <strong className="text-ink font-mono">
                    +{participant.whatsapp}
                  </strong>
                  ). Simpan atau unduh kartu tiket di bawah ini untuk ditunjukkan saat tiba di Ruang Pringgodani.
                </>
              ) : (
                <>
                  Data kehadiran Anda telah tersimpan. Silakan simpan tautan halaman ini atau unduh gambar PNG E-Ticket di bawah ini untuk dibawa pada hari-H.
                </>
              )}
            </p>
          </div>
        </div>
      )}

      {/* ── PANEL PANDUAN PEMBAYARAN HTM ── */}
      <TicketPaymentSlot
        ticketCode={participant.ticketCode}
        fullName={participant.fullName}
        generation={participant.generation}
        division={participant.division}
        paymentStatus={participant.paymentStatus}
        paymentMethod={participant.paymentMethod}
        qrisImageUrl={qrisImageUrl}
        paymentProofUrl={participant.paymentProofUrl}
        paymentProofUploadedAt={
          participant.paymentProofUploadedAt
            ? participant.paymentProofUploadedAt.toISOString()
            : null
        }
      />

      {/* ── KARTU VISUAL VALORANT TACTICAL BOARDING PASS (SESUAI REFERENSI) ── */}
      <TiltTicketCard>
        <div
          className="relative border-2 border-[#2A3B4C] hover:border-brand/60 transition-colors bg-[#0F1923] valo-chamfer overflow-hidden shadow-2xl flex flex-col"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(236, 232, 225, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(236, 232, 225, 0.03) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        >
          {/* Garis Aksen Ganda Atas: Merah 50% & Cyan 50% */}
          <div aria-hidden="true" className="h-1.5 flex w-full">
            <span className="w-1/2 h-full bg-[#FF4655]" />
            <span className="w-1/2 h-full bg-[#00E5FF]" />
          </div>

          {/* Corner Brackets Taktis */}
          <div
            aria-hidden="true"
            className="absolute top-3.5 left-3.5 w-4 h-4 border-t-2 border-l-2 border-[#FF4655] pointer-events-none z-20"
          />
          <div
            aria-hidden="true"
            className="absolute top-3.5 right-3.5 w-4 h-4 border-t-2 border-r-2 border-[#00E5FF] pointer-events-none z-20"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-3.5 left-3.5 w-4 h-4 border-b-2 border-l-2 border-[#FF4655] pointer-events-none z-20"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-3.5 right-3.5 w-4 h-4 border-b-2 border-r-2 border-[#00E5FF] pointer-events-none z-20"
          />

          {/* ── 1. HEADER ATAS: LOGO (KIRI) • EVENT MUBES (TENGAH) • RADIANT PASS (KANAN) ── */}
          <div className="px-5 sm:px-6 pt-6 pb-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 border-b border-[#243545] bg-[#0B131C]/90">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative h-10 w-10 sm:h-11 sm:w-11 shrink-0">
                <Image
                  src="/images/logo-saba-exploit.png"
                  alt="Logo Saba ExploIT"
                  fill
                  sizes="44px"
                  className="object-contain"
                  priority
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-display font-bold text-base sm:text-lg text-ink tracking-wider uppercase leading-none">
                  MUBES 2026
                </span>
                <span className="font-condensed font-semibold text-[10px] text-ink-subtle tracking-[0.14em] uppercase mt-1 truncate">
                  {eventSubtitle}
                </span>
              </div>
            </div>

            <div className="hidden sm:flex items-center px-2.5 py-1 bg-[#0F1923] border border-[#2A3B4C] font-mono text-[10px] font-bold text-[#ECE8E1] tracking-[0.12em] uppercase whitespace-nowrap shrink-0">
              EVENT MUBES // SABA EXPLOIT
            </div>

            <div className="flex items-center shrink-0">
              <div className="px-3 py-1.5 bg-[#00E5FF]/15 border border-[#00E5FF]/70 text-[#00E5FF] font-mono text-[11px] font-bold tracking-wider uppercase whitespace-nowrap shadow-[0_0_12px_rgba(0,229,255,0.2)]">
                {entryFeeLabel.toUpperCase()} • {entryFeeAmount.toUpperCase()}
              </div>
            </div>
          </div>

          {/* ── 2. SUB-HEADER & GARIS ARSIR DIAGONAL ── */}
          <div className="px-5 sm:px-6 pt-4 pb-3 space-y-2 border-b border-[#243545]/70">
            <div className="font-display font-bold text-base sm:text-xl text-[#ECE8E1] tracking-[0.06em] uppercase">
              OFFICIAL EVENT ACCESS PASS // BOARDING PASS
            </div>
            <div className="font-mono text-[10px] sm:text-[11px] text-ink-subtle tracking-[0.12em] uppercase">
              [SABA EXPLOIT • SMA NEGERI 1 BANTUL • GEN 1 - GEN 21]
            </div>
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="font-mono font-bold text-[10px] text-ink-muted tracking-[0.14em] uppercase whitespace-nowrap">
                LEVEL: 2026 • ACCESS: UNRESTRICTED
              </span>
              <div
                aria-hidden="true"
                className="h-2.5 flex-1 max-w-[220px] opacity-80"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(-55deg, #2A3B4C, #2A3B4C 4px, transparent 4px, transparent 8px, #FF4655 8px, #FF4655 12px, transparent 12px, transparent 16px)",
                }}
              />
            </div>
          </div>

          {/* ── 3. NAMEPLATE PESERTA BERSUDUT POTONG (CHAMFERED) + BAR MERAH ── */}
          <div className="p-5 sm:p-7 space-y-4">
            <div className="relative p-3 sm:p-4 bg-[#111A24] border border-[#2A3B4C]">
              {/* 4 Crosshair (⊕) di Keempat Sudut Bingkai */}
              <span
                aria-hidden="true"
                className="absolute top-1 left-1.5 font-mono text-xs text-ink-subtle select-none"
              >
                ⊕
              </span>
              <span
                aria-hidden="true"
                className="absolute top-1 right-1.5 font-mono text-xs text-ink-subtle select-none"
              >
                ⊕
              </span>
              <span
                aria-hidden="true"
                className="absolute bottom-1 left-1.5 font-mono text-xs text-ink-subtle select-none"
              >
                ⊕
              </span>
              <span
                aria-hidden="true"
                className="absolute bottom-1 right-1.5 font-mono text-xs text-ink-subtle select-none"
              >
                ⊕
              </span>

              {/* Pelat Krem #ECE8E1 Bersudut Potong (Chamfered) */}
              <div className="w-full bg-[#ECE8E1] valo-chamfer-sm px-4 py-4 text-[#0F1923] font-display font-black text-2xl sm:text-4xl tracking-wide uppercase truncate text-center shadow-md">
                {participant.fullName.toUpperCase()}
              </div>

              {/* Bar Merah #FF4655 + Sub-bar Gelap */}
              <div className="w-full bg-[#FF4655] px-4 py-2 flex items-center justify-center gap-2 font-mono text-xs sm:text-sm text-white font-black tracking-wider uppercase">
                <span className="truncate">
                  {participant.generation.toUpperCase()} • {participant.division.toUpperCase()}
                </span>
                {participant.isOnTheSpot && (
                  <span className="px-1.5 py-0.5 bg-[#0F1923] text-[#F59E0B] text-[10px] font-black uppercase shrink-0">
                    OTS
                  </span>
                )}
              </div>
              <div className="w-full bg-[#0D1620] px-4 py-1.5 border-t border-[#243545] flex items-center justify-center font-mono text-[10px] text-ink-subtle tracking-[0.16em] uppercase">
                SABA EXPLOIT • REG: ACTIVE
              </div>
            </div>

            {/* ── 4. STATUS BAR CYAN BERCAHAYA DENGAN DOT MATRIX & LENCANA CENTANG ── */}
            <div
              className={`w-full px-3.5 py-2.5 border flex items-center justify-between gap-2 font-mono text-xs sm:text-sm font-bold tracking-[0.12em] uppercase ${
                participant.isCheckedIn
                  ? "bg-emerald-500/15 border-emerald-400/70 text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.22)]"
                  : "bg-[#00E5FF]/12 border-[#00E5FF]/70 text-[#00E5FF] shadow-[0_0_16px_rgba(0,229,255,0.22)]"
              }`}
            >
              {/* Dot matrix kiri */}
              <span
                aria-hidden="true"
                className="hidden sm:inline tracking-[0.25em] text-[10px] opacity-70 shrink-0"
              >
                •••••
              </span>

              <span className="whitespace-nowrap truncate text-center flex-1">
                {participant.isCheckedIn
                  ? "[ STATUS: VERIFIED • CHECKED IN ]"
                  : "[ STATUS: READY FOR CHECK-IN ]"}
              </span>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  aria-hidden="true"
                  className="hidden sm:inline tracking-[0.25em] text-[10px] opacity-70"
                >
                  •••••
                </span>
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    participant.isCheckedIn
                      ? "bg-emerald-400 text-[#0F1923]"
                      : "bg-[#00E5FF] text-[#0F1923]"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 stroke-[2.5]" />
                </span>
              </div>
            </div>

            {/* Lencana Status Pembayaran HTM */}
            <div className="w-full px-3.5 py-2 border border-edge bg-[#14202C] flex items-center justify-between gap-2 font-mono text-[11px]">
              <span className="text-ink-muted uppercase tracking-wider truncate">
                STATUS HTM ({paymentMeta.methodLabel})
              </span>
              <span
                className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 ${paymentMeta.badgeClass}`}
              >
                {paymentMeta.label}
              </span>
            </div>

            {/* ── 5. GARIS SOBEKAN & BARCODE VERTIKAL ── */}
            <div className="relative pt-3 pb-1 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <div
                  aria-hidden="true"
                  className="h-2 w-28 opacity-65"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(-55deg, #2A3B4C, #2A3B4C 4px, transparent 4px, transparent 8px)",
                  }}
                />
                <span className="font-mono text-[10px] font-bold text-[#00E5FF] tracking-[0.14em] uppercase whitespace-nowrap">
                  TICKET ID: {participant.ticketCode}
                </span>
              </div>

              <div className="relative flex items-center">
                <div
                  aria-hidden="true"
                  className="absolute -left-8 sm:-left-10 -top-3 h-6 w-6 rounded-full bg-surface border-r border-[#2A3B4C]"
                />
                <div className="w-full border-t-2 border-dashed border-[#2A3B4C]" />
                <div
                  aria-hidden="true"
                  className="absolute -right-8 sm:-right-10 -top-3 h-6 w-6 rounded-full bg-surface border-l border-[#2A3B4C]"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="font-mono text-[10px] text-ink-subtle tracking-[0.12em] uppercase truncate">
                  TICKET STUB // TEAR ALONG PERFORATION
                </span>
                {/* Grafik Garis Barcode Vertikal */}
                <div className="flex flex-col items-end shrink-0">
                  <div
                    aria-hidden="true"
                    className="h-5 w-28 opacity-85"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(90deg, #ECE8E1 0 2px, transparent 2px 4px, #ECE8E1 4px 5px, transparent 5px 8px, #ECE8E1 8px 11px, transparent 11px 13px)",
                    }}
                  />
                  <span className="font-mono text-[9px] text-ink-subtle tracking-[0.18em] mt-0.5">
                    {participant.ticketCode}
                  </span>
                </div>
              </div>
            </div>

            {/* ── 6. AREA QR CODE DENGAN PANAH TAKTIS (>>>>> & <<<<<) ── */}
            <div className="relative flex items-center justify-center gap-3 sm:gap-5 py-2">
              <span
                aria-hidden="true"
                className="hidden sm:inline font-mono text-xs font-bold tracking-[0.2em] text-[#FF4655]/80 select-none"
              >
                &gt;&gt;&gt;&gt;&gt;
              </span>

              <div className="relative p-3.5 bg-[#0B131C] border border-[#243545]">
                <span
                  aria-hidden="true"
                  className="absolute top-1 left-1 w-3.5 h-3.5 border-t-2 border-l-2 border-[#FF4655]"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-1 w-3.5 h-3.5 border-t-2 border-r-2 border-[#00E5FF]"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 left-1 w-3.5 h-3.5 border-b-2 border-l-2 border-[#FF4655]"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 right-1 w-3.5 h-3.5 border-b-2 border-r-2 border-[#00E5FF]"
                />

                <div className="bg-white p-3.5 sm:p-4 rounded-xl shadow-2xl flex items-center justify-center border-2 border-[#ECE8E1]">
                  <div className="relative w-[190px] h-[190px] sm:w-[210px] sm:h-[210px] flex items-center justify-center">
                    <Image
                      src={qrDataUrl}
                      alt={`QR Code Tiket ${participant.ticketCode}`}
                      width={210}
                      height={210}
                      className="w-full h-full object-contain"
                      priority
                    />
                  </div>
                </div>
              </div>

              <span
                aria-hidden="true"
                className="hidden sm:inline font-mono text-xs font-bold tracking-[0.2em] text-[#00E5FF]/80 select-none"
              >
                &lt;&lt;&lt;&lt;&lt;
              </span>
            </div>

            <div className="text-center space-y-1">
              <div className="font-mono font-black text-2xl sm:text-3xl text-[#ECE8E1] tracking-[0.14em] tabular-nums">
                {participant.ticketCode}
              </div>
              <div className="font-condensed text-[11px] tracking-widest text-ink-muted uppercase font-bold">
                TUNJUKKAN PADA MEJA REGISTRASI RUANG PRINGGODANI
              </div>
              <div className="font-mono text-[10px] tracking-[0.16em] text-[#00E5FF] uppercase font-bold">
                ⊕ [ SCAN TO VERIFY ENTRY ] ⊕
              </div>
            </div>

            {/* ── 7. FOOTER KARTU TIKET (2 KOLOM + BARIS PENUTUP) ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#243545]">
              <div className="flex items-start gap-2.5 p-3.5 bg-[#14202C] border border-edge">
                <Calendar className="h-4 w-4 text-[#FF4655] shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <span className="block font-display font-bold text-xs tracking-wider text-[#ECE8E1] uppercase">
                    {eventDateDisplay.toUpperCase()}
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted block mt-0.5">
                    {eventTimeDisplay.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3.5 bg-[#14202C] border border-edge">
                <MapPin className="h-4 w-4 text-[#00E5FF] shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <span className="block font-display font-bold text-xs tracking-wider text-[#ECE8E1] uppercase">
                    SMA NEGERI 1 BANTUL
                  </span>
                  <span className="font-mono text-[10px] text-ink-muted block mt-0.5 leading-snug">
                    RUANG PRINGGODANI • JL. KHA WAKHID HASYIM 99, BANTUL
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 font-mono text-[10px] text-ink-subtle border-t border-edge/60">
              <span className="truncate">
                SABA EXPLOIT ALUMNI &amp; ACTIVE MEMBERS CONVENTION
              </span>
              <span className="text-[#00E5FF] font-bold uppercase tracking-wider whitespace-nowrap shrink-0">
                TACTICAL ACCESS PASS v2026
              </span>
            </div>
          </div>

          {/* Garis Aksen Ganda Bawah */}
          <div aria-hidden="true" className="h-1.5 flex w-full">
            <span className="w-1/2 h-full bg-[#FF4655]" />
            <span className="w-1/2 h-full bg-[#00E5FF]" />
          </div>
        </div>
      </TiltTicketCard>

      {/* ── KOMPONEN AKSI: DOWNLOAD, SALIN TAUTAN, KIRIM ULANG WA ── */}
      <TicketActions
        ticketCode={participant.ticketCode}
        hasWhatsapp={Boolean(participant.whatsapp)}
      />
    </div>
  );
}
