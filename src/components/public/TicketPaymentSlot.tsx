"use client";

import React from "react";
import {
  QrCode,
  Banknote,
  CheckCircle2,
  Download,
  MessageCircle,
} from "lucide-react";
import {
  EVENT_HTM_AMOUNT,
  PAYMENT_CONFIG,
  formatRupiah,
  normalizePaymentMethod,
} from "@/lib/payment";

export interface TicketPaymentSlotProps {
  ticketCode: string;
  fullName: string;
  generation?: string;
  division?: string;
  paymentStatus: string;
  paymentMethod: string;
  qrisImageUrl?: string | null;
  amount?: number;
}

/**
 * Panel Panduan Pembayaran HTM di halaman E-Ticket.
 * Menampilkan konfirmasi lunas jika PAID, atau instruksi sesuai metode (QRIS, ONSITE) jika UNPAID.
 */
export function TicketPaymentSlot({
  ticketCode,
  fullName,
  generation,
  division,
  paymentStatus,
  paymentMethod,
  qrisImageUrl = null,
  amount = EVENT_HTM_AMOUNT,
}: TicketPaymentSlotProps) {
  const method = normalizePaymentMethod(paymentMethod);
  const formattedAmount = formatRupiah(amount);
  const formattedUpper = formattedAmount.toUpperCase();

  if (paymentStatus === "PAID") {
    return (
      <div className="border border-emerald-500/40 bg-emerald-500/10 p-4 valo-chamfer-sm flex items-center gap-3">
        <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="font-condensed font-bold uppercase text-sm text-emerald-300 tracking-wide">
            HTM LUNAS • {formattedUpper}
          </p>
          <p className="font-sans text-xs text-ink-muted">
            Tiket {ticketCode} sudah lunas dan siap dipindai di meja registrasi Ruang Pringgodani.
          </p>
        </div>
      </div>
    );
  }

  if (method === "QRIS") {
    const identityLine = [generation, division].filter(Boolean).join(" • ") || "-";
    const waText = encodeURIComponent(
      `Halo Panitia Mubes Saba ExploIT 2026,\nKonfirmasi pembayaran HTM QRIS ${formattedAmount}:\n• Nama Peserta: ${fullName}\n• Angkatan/Divisi: ${identityLine}\n• Kode Tiket: ${ticketCode}\n\nBerikut saya lampirkan bukti pembayarannya:`
    );
    const waHref = `https://wa.me/${PAYMENT_CONFIG.confirmationWhatsapp}?text=${waText}`;

    return (
      <div className="border border-amber-500/40 bg-[#14202C] p-5 valo-chamfer-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <QrCode className="h-5 w-5 text-amber-400 shrink-0" />
            <span className="px-2.5 py-1 bg-amber-500/15 text-amber-300 border border-amber-500/35 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap truncate">
              MENUNGGU PEMBAYARAN QRIS • {formattedUpper}
            </span>
          </div>
          <span className="font-mono text-[10px] font-bold text-amber-300 border border-amber-500/40 px-2 py-0.5 whitespace-nowrap shrink-0">
            {ticketCode}
          </span>
        </div>

        <div className="flex flex-col items-center justify-center bg-[#0F1923] border border-edge p-4 space-y-3">
          {qrisImageUrl ? (
            <div className="bg-white p-3 w-fit">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrisImageUrl}
                alt={`QRIS Pembayaran HTM ${ticketCode}`}
                className="w-48 h-48 sm:w-56 sm:h-56 object-contain"
              />
            </div>
          ) : (
            <div className="w-full max-w-xs py-10 px-4 border border-dashed border-edge-strong text-center space-y-2">
              <QrCode className="h-8 w-8 text-ink-subtle mx-auto" />
              <p className="font-sans text-xs text-ink-muted">
                Kode QRIS panitia sedang dimuat
              </p>
            </div>
          )}

          <p className="font-mono text-[11px] text-ink-subtle text-center">
            NOMINAL: <strong className="text-white">{formattedAmount}</strong> • KODE TIKET:{" "}
            <strong className="text-white">{ticketCode}</strong>
          </p>

          {qrisImageUrl && (
            <a
              href={qrisImageUrl}
              download="QRIS-Mubes-Saba-ExploIT-2026"
              className="min-h-[44px] px-4 py-2 bg-[#14202C] hover:bg-[#1C2C3C] border border-edge-strong text-white font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Download className="h-4 w-4 text-[#00E5FF] shrink-0" />
              <span>Unduh Gambar QRIS</span>
            </a>
          )}
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] w-full px-4 py-2.5 bg-[#FF4655] hover:bg-[#e03543] text-white font-condensed font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          <span>Kirim Bukti Pembayaran ke WA Panitia</span>
        </a>
      </div>
    );
  }

  return (
    <div className="border border-[#00E5FF]/40 bg-[#14202C] p-4 valo-chamfer-sm flex items-start gap-3">
      <Banknote className="h-5 w-5 text-[#00E5FF] shrink-0 mt-0.5" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <span className="inline-block px-2.5 py-0.5 bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/40 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider">
          BAYAR LANGSUNG DI TEMPAT • {formattedUpper}
        </span>
        <p className="font-sans text-xs text-ink-muted leading-relaxed">
          Siapkan uang tunai pas <strong className="text-white">{formattedAmount}</strong> saat registrasi ulang di Ruang Pringgodani pada Senin, 28 Desember 2026.
        </p>
      </div>
    </div>
  );
}
