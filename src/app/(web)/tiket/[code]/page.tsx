import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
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
import { TiltTicketCard } from "@/components/public/TiltTicketCard";
import { TicketActions } from "@/components/public/TicketActions";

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
      "Kartu E-Ticket Resmi Musyawarah Besar Saba ExploIT 2026 • Senin, 28 Desember 2026 • SMA Negeri 1 Bantul (Ruang Yudistira).";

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
  const description = `Tiket Resmi Peserta • ${participant.generation} • ${participant.division} | Senin, 28 Desember 2026 • SMA Negeri 1 Bantul (Ruang Yudistira)`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "id_ID",
      siteName: "Mubes Saba ExploIT 2026",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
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
              Peserta telah berhasil melakukan pemindaian kehadiran di meja registrasi Ruang Yudistira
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
                  ). Simpan atau unduh kartu tiket di bawah ini untuk ditunjukkan saat tiba di Ruang Yudistira.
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

      {/* ── KARTU VISUAL VALORANT TACTICAL BOARDING PASS (DIBUNGKUS TILT 3D CLIENT) ── */}
      <TiltTicketCard>
        <div className="relative border-2 border-[#2A3B4C] hover:border-brand/60 transition-colors bg-[#0A1118] valo-chamfer overflow-hidden shadow-2xl flex flex-col">
          {/* Garis Aksen Ganda Atas: Merah & Cyan Neon */}
          <div aria-hidden="true" className="h-1.5 flex w-full">
            <span className="w-3/5 h-full bg-[#FF4655]" />
            <span className="w-2/5 h-full bg-[#00E5FF]" />
          </div>

          {/* Corner Brackets Taktis */}
          <div
            aria-hidden="true"
            className="absolute top-3 left-3 w-3.5 h-3.5 border-t-2 border-l-2 border-[#FF4655] pointer-events-none z-20"
          />
          <div
            aria-hidden="true"
            className="absolute top-3 right-3 w-3.5 h-3.5 border-t-2 border-r-2 border-[#00E5FF] pointer-events-none z-20"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-3 w-3.5 h-3.5 border-b-2 border-l-2 border-[#00E5FF] pointer-events-none z-20"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-3 right-3 w-3.5 h-3.5 border-b-2 border-r-2 border-[#FF4655] pointer-events-none z-20"
          />

          {/* ── 1. TOP HEADER: LOGO (KIRI) • EVENT PROTOCOL (TENGAH) • RADIANT PASS (KANAN) ── */}
          <div className="px-5 sm:px-6 pt-6 pb-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 border-b border-[#243545] bg-[#111A24]/95">
            {/* Kiri: Logo Resmi Saba ExploIT + Identitas Mubes */}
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
                <span className="font-condensed font-semibold text-[10px] text-[#FF4655] tracking-[0.14em] uppercase mt-1 truncate">
                  {eventSubtitle}
                </span>
              </div>
            </div>

            {/* Tengah: Badge EVENT PROTOCOL // SABA EXPLOIT */}
            <div className="hidden sm:flex items-center px-2.5 py-1 bg-[#0F1923] border border-[#2A3B4C] font-mono text-[10px] font-bold text-[#ECE8E1] tracking-[0.14em] uppercase whitespace-nowrap shrink-0">
              EVENT PROTOCOL // SABA EXPLOIT
            </div>

            {/* Kanan: Badge Resmi HTM */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="px-3 py-1 bg-[#00E5FF]/10 border border-[#00E5FF]/50 text-[#00E5FF] font-mono text-[11px] font-bold tracking-wider uppercase whitespace-nowrap">
                {entryFeeLabel.toUpperCase()} • {entryFeeAmount.toUpperCase()}
              </div>
            </div>
          </div>

          {/* ── 2. META SUB-HEADER ── */}
          <div className="px-5 sm:px-6 py-3 bg-[#0D1620] border-b border-[#243545] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <div className="flex flex-col min-w-0">
              <span className="font-mono font-bold text-[11px] text-[#ECE8E1] tracking-[0.18em] uppercase truncate">
                OFFICIAL EVENT ACCESS PASS // BOARDING PASS
              </span>
              <span className="font-mono text-[10px] text-ink-subtle tracking-[0.12em] uppercase truncate mt-0.5">
                [SABA EXPLOIT • SMA NEGERI 1 BANTUL • GEN 1 - GEN 21]
              </span>
            </div>
            <span className="font-mono font-bold text-[10px] text-[#00E5FF] tracking-[0.14em] uppercase whitespace-nowrap shrink-0">
              LEVEL: 2026 • ACCESS: UNRESTRICTED
            </span>
          </div>

          {/* ── 3. NAMEPLATE PLAYER & STATUS BAR ── */}
          <div className="p-5 sm:p-7 space-y-4">
            {/* Kotak Gelap dengan Bracket Bersudut Taktis */}
            <div className="relative p-3 sm:p-4 bg-[#111A24] border border-[#243545]">
              <span
                aria-hidden="true"
                className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-[#FF4655]"
              />
              <span
                aria-hidden="true"
                className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-[#00E5FF]"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-[#00E5FF]"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-[#FF4655]"
              />

              {/* Pelat Krem #ECE8E1 dengan Teks Hitam Tebal #0F1923 */}
              <div className="w-full bg-[#ECE8E1] px-4 py-3.5 text-[#0F1923] font-display font-black text-2xl sm:text-3xl tracking-wide uppercase truncate text-center shadow-md">
                {participant.fullName.toUpperCase()}
              </div>

              {/* Bar Bawah: Pita Merah #FF4655 */}
              <div className="w-full bg-[#FF4655] px-4 py-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 font-mono text-xs text-white font-bold min-w-0">
                <div className="flex items-center gap-2 min-w-0 truncate">
                  <span className="uppercase tracking-wider truncate">
                    {participant.generation.toUpperCase()} • {participant.division.toUpperCase()}
                  </span>
                  {participant.isOnTheSpot && (
                    <span className="px-1.5 py-0.5 bg-[#0F1923] text-[#F59E0B] text-[10px] font-black uppercase shrink-0">
                      OTS
                    </span>
                  )}
                </div>
                <span className="text-[10px] tracking-[0.14em] uppercase text-white/90 whitespace-nowrap shrink-0">
                  DEPT: TECH / REG: ACTIVE
                </span>
              </div>
            </div>

            {/* Status Bar Bercahaya dengan Ikon Checklist */}
            {participant.isCheckedIn ? (
              <div className="w-full px-4 py-2.5 bg-emerald-500/15 border border-emerald-400/60 shadow-[0_0_16px_rgba(16,185,129,0.2)] flex items-center justify-center gap-2 font-mono text-xs sm:text-sm font-bold text-emerald-300 tracking-[0.14em] uppercase">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span className="whitespace-nowrap truncate">
                  [ STATUS: VERIFIED • CHECKED IN ]
                </span>
              </div>
            ) : (
              <div className="w-full px-4 py-2.5 bg-[#00E5FF]/12 border border-[#00E5FF]/60 shadow-[0_0_16px_rgba(0,229,255,0.2)] flex items-center justify-center gap-2 font-mono text-xs sm:text-sm font-bold text-[#00E5FF] tracking-[0.14em] uppercase">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00E5FF]" />
                <span className="whitespace-nowrap truncate">
                  [ STATUS: READY FOR CHECK-IN ]
                </span>
              </div>
            )}

            {/* ── 4. TEAR PERFORATION ── */}
            <div className="relative pt-4 pb-2 flex flex-col gap-2">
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
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-ink-subtle tracking-[0.12em] uppercase">
                <span className="truncate">
                  TICKET STUB // TEAR ALONG PERFORATION
                </span>
                <span className="text-[#00E5FF] font-bold whitespace-nowrap shrink-0">
                  TICKET ID: {participant.ticketCode}
                </span>
              </div>
            </div>

            {/* ── 5. QR VERIFICATION DOCK DENGAN CROSSHAIR BRACKET & PANAH TAKTIS ── */}
            <div className="relative max-w-[330px] mx-auto p-4 sm:p-5 bg-[#0F1923] border border-[#243545]">
              {/* Crosshair Bracket 4 Penjuru */}
              <span
                aria-hidden="true"
                className="absolute top-1.5 left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-[#00E5FF]"
              />
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-[#FF4655]"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-1.5 left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-[#FF4655]"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-1.5 right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-[#00E5FF]"
              />

              {/* Pola Panah Taktis Atas */}
              <div className="flex items-center justify-between font-mono text-[10px] font-bold tracking-[0.2em] text-ink-subtle mb-3">
                <span className="text-[#FF4655]">&lt;&lt;&lt;</span>
                <span className="text-[#00E5FF]">VERIFICATION DOCK</span>
                <span className="text-[#FF4655]">&gt;&gt;&gt;</span>
              </div>

              <div className="bg-white p-4 sm:p-5 rounded-xl shadow-2xl flex flex-col items-center justify-center text-center border-2 border-[#ECE8E1]">
                <div className="relative w-[196px] h-[196px] sm:w-[216px] sm:h-[216px] flex items-center justify-center">
                  <Image
                    src={qrDataUrl}
                    alt={`QR Code Tiket ${participant.ticketCode}`}
                    width={216}
                    height={216}
                    className="w-full h-full object-contain"
                    priority
                  />
                </div>

                {/* Kode Tiket Monospace Tebal */}
                <div className="font-mono font-black text-2xl sm:text-3xl text-zinc-950 tracking-wider tabular-nums mt-2">
                  {participant.ticketCode}
                </div>

                <div className="font-condensed text-[11px] tracking-widest text-zinc-700 uppercase font-bold mt-1">
                  TUNJUKKAN PADA MEJA REGISTRASI RUANG YUDISTIRA
                </div>
                <div className="font-mono text-[10px] tracking-[0.18em] text-[#FF4655] uppercase font-bold mt-1">
                  [ SCAN TO VERIFY ENTRY ]
                </div>
              </div>
            </div>

            {/* ── 6. FOOTER TICKET (2 KOLOM + BARIS PENUTUP) ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#243545]">
              <div className="flex items-start gap-2.5 p-3.5 bg-[#14202C] border border-edge">
                <Calendar className="h-4 w-4 text-[#FF4655] shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <span className="block font-condensed font-bold text-[10px] tracking-[0.16em] text-ink-subtle uppercase">
                    WAKTU PELAKSANAAN
                  </span>
                  <span className="font-mono font-semibold text-[11px] text-ink block mt-0.5 leading-snug">
                    {eventDateDisplay.toUpperCase()} • {eventTimeDisplay.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3.5 bg-[#14202C] border border-edge">
                <MapPin className="h-4 w-4 text-[#00E5FF] shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <span className="block font-condensed font-bold text-[10px] tracking-[0.16em] text-ink-subtle uppercase">
                    LOKASI ACARA
                  </span>
                  <span className="font-mono font-semibold text-[11px] text-ink block mt-0.5 leading-snug">
                    SMA NEGERI 1 BANTUL • RUANG YUDISTIRA (LANTAI 2) • JL. KHA WAKHID HASYIM 99, BANTUL
                  </span>
                </div>
              </div>
            </div>

            {/* Baris Penutup */}
            <div className="pt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 font-mono text-[10px] text-ink-subtle border-t border-edge/60">
              <span className="truncate">
                SABA EXPLOIT ALUMNI &amp; ACTIVE MEMBERS CONVENTION
              </span>
              <span className="text-[#00E5FF] font-bold uppercase tracking-wider whitespace-nowrap shrink-0">
                TACTICAL ACCESS PASS v2026
              </span>
            </div>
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
