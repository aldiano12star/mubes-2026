import React from "react";
import { QrCode, CreditCard, CheckCircle2 } from "lucide-react";
import {
  ACTIVE_PAYMENT_MODE,
  EVENT_HTM_AMOUNT,
  formatRupiah,
  type PaymentMode,
} from "@/lib/payment";

export interface TicketPaymentSlotProps {
  ticketCode: string;
  fullName: string;
  paymentStatus: string;
  paymentMethod: string;
  mode?: PaymentMode;
  amount?: number;
  qrImageUrl?: string;
  snapToken?: string;
  redirectUrl?: string;
}

/**
 * Slot Modular Pembayaran HTM di atas Kartu E-Ticket.
 * Saat ACTIVE_PAYMENT_MODE === "ONSITE_ONLY", tidak merender box placeholder apa pun.
 * Siap menampilkan QRIS Statis atau tombol Payment Gateway ketika mode diaktifkan.
 */
export function TicketPaymentSlot({
  ticketCode,
  paymentStatus,
  mode = ACTIVE_PAYMENT_MODE,
  amount = EVENT_HTM_AMOUNT,
  qrImageUrl,
  redirectUrl,
}: TicketPaymentSlotProps) {
  if (mode === "ONSITE_ONLY") {
    return null;
  }

  if (paymentStatus === "PAID") {
    return (
      <div className="border border-emerald-500/40 bg-emerald-500/10 p-4 valo-chamfer-sm flex items-center gap-3">
        <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="font-condensed font-bold uppercase text-sm text-emerald-300 tracking-wide">
            PEMBAYARAN HTM TERKONFIRMASI LUNAS ({formatRupiah(amount)})
          </p>
          <p className="font-sans text-xs text-ink-muted">
            Tiket {ticketCode} sudah lunas dan siap dipindai di meja registrasi.
          </p>
        </div>
      </div>
    );
  }

  if (mode === "QRIS_STATIC") {
    return (
      <div className="border border-[#00E5FF]/40 bg-[#14202C] p-5 valo-chamfer-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <QrCode className="h-5 w-5 text-[#00E5FF] shrink-0" />
            <h3 className="font-condensed font-bold uppercase text-sm text-white tracking-wider truncate">
              PEMBAYARAN HTM VIA QRIS ({formatRupiah(amount)})
            </h3>
          </div>
          <span className="font-mono text-[10px] text-[#00E5FF] border border-[#00E5FF]/40 px-2 py-0.5 whitespace-nowrap shrink-0">
            {ticketCode}
          </span>
        </div>
        {qrImageUrl && (
          <div className="bg-white p-3 w-fit mx-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrImageUrl}
              alt={`QRIS Pembayaran HTM ${ticketCode}`}
              className="w-44 h-44 object-contain"
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="border border-[#FF4655]/40 bg-[#14202C] p-5 valo-chamfer-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3 min-w-0">
        <CreditCard className="h-5 w-5 text-[#FF4655] shrink-0 mt-0.5" />
        <div className="min-w-0">
          <h3 className="font-condensed font-bold uppercase text-sm text-white tracking-wider">
            SELESAIKAN PEMBAYARAN HTM ({formatRupiah(amount)})
          </h3>
          <p className="font-sans text-xs text-ink-muted mt-0.5">
            Lanjutkan pembayaran online untuk mengaktifkan status HTM Lunas pada tiket {ticketCode}.
          </p>
        </div>
      </div>
      {redirectUrl && (
        <a
          href={redirectUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-4 py-2 bg-[#FF4655] hover:bg-[#e03543] text-white font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center whitespace-nowrap shrink-0"
        >
          Bayar Sekarang
        </a>
      )}
    </div>
  );
}
