"use client";

import React, { useState } from "react";
import {
  Landmark,
  QrCode,
  Banknote,
  CheckCircle2,
  Copy,
  Check,
  MessageCircle,
} from "lucide-react";
import { toast } from "@/components/ui/Toast";
import {
  EVENT_HTM_AMOUNT,
  PAYMENT_CONFIG,
  formatRupiah,
  normalizePaymentMethod,
} from "@/lib/payment";

export interface TicketPaymentSlotProps {
  ticketCode: string;
  fullName: string;
  paymentStatus: string;
  paymentMethod: string;
  qrisImageUrl?: string | null;
  amount?: number;
}

/**
 * Panel Panduan Pembayaran HTM di halaman E-Ticket.
 * Menampilkan konfirmasi lunas jika PAID, atau instruksi sesuai metode (TRANSFER, QRIS, ONSITE) jika UNPAID.
 */
export function TicketPaymentSlot({
  ticketCode,
  fullName,
  paymentStatus,
  paymentMethod,
  qrisImageUrl = null,
  amount = EVENT_HTM_AMOUNT,
}: TicketPaymentSlotProps) {
  const [copied, setCopied] = useState(false);
  const method = normalizePaymentMethod(paymentMethod);
  const formattedAmount = formatRupiah(amount);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(PAYMENT_CONFIG.bankAccountNumber);
      setCopied(true);
      toast.success("Nomor rekening berhasil disalin!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin nomor rekening.");
    }
  };

  if (paymentStatus === "PAID") {
    return (
      <div className="border border-emerald-500/40 bg-emerald-500/10 p-4 valo-chamfer-sm flex items-center gap-3">
        <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="font-condensed font-bold uppercase text-sm text-emerald-300 tracking-wide">
            PEMBAYARAN HTM TERKONFIRMASI LUNAS ({formattedAmount})
          </p>
          <p className="font-sans text-xs text-ink-muted">
            Tiket {ticketCode} sudah lunas dan siap dipindai di meja registrasi Ruang Pringgodani.
          </p>
        </div>
      </div>
    );
  }

  if (method === "TRANSFER") {
    const waText = encodeURIComponent(
      `Halo Panitia Mubes Saba ExploIT 2026,\nSaya ingin mengirimkan bukti transfer HTM (${formattedAmount}) untuk:\n• Nama: ${fullName}\n• Kode Tiket: ${ticketCode}\n\nBerikut bukti transfer saya:`
    );
    const waHref = `https://wa.me/${PAYMENT_CONFIG.confirmationWhatsapp}?text=${waText}`;

    return (
      <div className="border border-amber-500/40 bg-[#14202C] p-5 valo-chamfer-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Landmark className="h-5 w-5 text-amber-400 shrink-0" />
            <h3 className="font-condensed font-bold uppercase text-sm sm:text-base text-white tracking-wider truncate">
              PANDUAN TRANSFER BANK • {formattedAmount}
            </h3>
          </div>
          <span className="font-mono text-[10px] font-bold text-amber-300 border border-amber-500/40 px-2 py-0.5 whitespace-nowrap shrink-0">
            {ticketCode}
          </span>
        </div>

        <div className="bg-[#0F1923] border border-edge p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-ink-muted font-sans">Bank Tujuan</span>
            <span className="font-condensed font-bold uppercase text-white tracking-wide">
              {PAYMENT_CONFIG.bankName}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-ink-muted font-sans">Atas Nama</span>
            <span className="font-sans font-semibold text-white">
              {PAYMENT_CONFIG.bankAccountHolder}
            </span>
          </div>

          <div className="pt-2 border-t border-edge/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                NOMOR REKENING
              </span>
              <span className="font-mono font-bold text-xl sm:text-2xl text-white tracking-wider tabular-nums select-all">
                {PAYMENT_CONFIG.bankAccountNumber}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopyAccount}
              className="min-h-[44px] px-4 py-2 bg-[#1A2836] hover:bg-[#223446] border border-edge-strong text-white font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span className="text-emerald-300">Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#00E5FF] shrink-0" />
                  <span>Salin Nomor Rekening</span>
                </>
              )}
            </button>
          </div>
        </div>

        <p className="font-sans text-xs text-ink-muted leading-relaxed">
          Tuliskan kode tiket{" "}
          <strong className="font-mono text-white">{ticketCode}</strong> pada
          catatan transfer, lalu kirimkan bukti transfer ke WhatsApp bendahara panitia.
        </p>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] w-full px-4 py-2.5 bg-[#FF4655] hover:bg-[#e03543] text-white font-condensed font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          <span>Kirim Bukti Transfer ke WA Panitia</span>
        </a>
      </div>
    );
  }

  if (method === "QRIS") {
    const waText = encodeURIComponent(
      `Halo Panitia Mubes Saba ExploIT 2026,\nSaya ingin mengirimkan bukti pembayaran QRIS HTM (${formattedAmount}) untuk:\n• Nama: ${fullName}\n• Kode Tiket: ${ticketCode}\n\nBerikut bukti pembayaran QRIS saya:`
    );
    const waHref = `https://wa.me/${PAYMENT_CONFIG.confirmationWhatsapp}?text=${waText}`;

    return (
      <div className="border border-amber-500/40 bg-[#14202C] p-5 valo-chamfer-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <QrCode className="h-5 w-5 text-amber-400 shrink-0" />
            <h3 className="font-condensed font-bold uppercase text-sm sm:text-base text-white tracking-wider truncate">
              PEMBAYARAN QRIS • {formattedAmount}
            </h3>
          </div>
          <span className="font-mono text-[10px] font-bold text-amber-300 border border-amber-500/40 px-2 py-0.5 whitespace-nowrap shrink-0">
            {ticketCode}
          </span>
        </div>

        <div className="flex flex-col items-center justify-center bg-[#0F1923] border border-edge p-4">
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
                Gambar QRIS sedang disiapkan panitia
              </p>
            </div>
          )}
          <p className="font-mono text-[11px] text-ink-subtle mt-3 text-center">
            NOMINAL: <strong className="text-white">{formattedAmount}</strong> • KODE TIKET:{" "}
            <strong className="text-white">{ticketCode}</strong>
          </p>
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] w-full px-4 py-2.5 bg-[#FF4655] hover:bg-[#e03543] text-white font-condensed font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          <span>Kirim Bukti QRIS ke WA Panitia</span>
        </a>
      </div>
    );
  }

  return (
    <div className="border border-[#00E5FF]/40 bg-[#14202C] p-4 valo-chamfer-sm flex items-start gap-3">
      <Banknote className="h-5 w-5 text-[#00E5FF] shrink-0 mt-0.5" />
      <div className="min-w-0 flex-1">
        <h3 className="font-condensed font-bold uppercase text-sm text-[#00E5FF] tracking-wider">
          BAYAR LANGSUNG HARI-H • {formattedAmount}
        </h3>
        <p className="font-sans text-xs text-ink-muted leading-relaxed mt-0.5">
          Siapkan uang tunai pas <strong className="text-white">{formattedAmount}</strong> saat melakukan scan QR E-Ticket di meja registrasi Ruang Pringgodani pada Senin, 28 Desember 2026.
        </p>
      </div>
    </div>
  );
}
