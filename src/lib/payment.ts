/**
 * Modul Adapter Pembayaran HTM Terpusat (Modular Payment Foundation)
 * Siap dikembangkan ke QRIS Statis maupun Payment Gateway (Midtrans/Xendit)
 * tanpa mengubah alur pendaftaran publik yang sudah berjalan.
 */

export type PaymentMode = "ONSITE_ONLY" | "QRIS_STATIC" | "PAYMENT_GATEWAY";
export type PaymentMethod = "ONSITE" | "QRIS_STATIC" | "PAYMENT_GATEWAY";
export type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "EXPIRED";

export const ACTIVE_PAYMENT_MODE: PaymentMode = "ONSITE_ONLY";
export const EVENT_HTM_AMOUNT = 20000;

/**
 * Memformat angka nominal ke format Rupiah Indonesia (contoh: Rp 20.000)
 */
export function formatRupiah(amount: number = EVENT_HTM_AMOUNT): string {
  return `Rp ${new Intl.NumberFormat("id-ID").format(amount)}`;
}

export interface PaymentStatusMeta {
  status: PaymentStatus;
  method: PaymentMethod;
  label: string;
  shortLabel: string;
  methodLabel: string;
  tone: "paid" | "pending" | "unpaid" | "expired";
  badgeClass: string;
  ticketBarClass: string;
}

const METHOD_LABELS: Record<PaymentMethod, string> = {
  ONSITE: "Bayar di Lokasi (OTS)",
  QRIS_STATIC: "QRIS Statis",
  PAYMENT_GATEWAY: "Payment Gateway",
};

/**
 * Mengembalikan label bersih dan variasi warna badge UI berdasarkan status & metode pembayaran.
 */
export function getPaymentStatusMeta(
  paymentStatus?: string | null,
  paymentMethod?: string | null
): PaymentStatusMeta {
  const normalizedStatus = (paymentStatus?.toUpperCase() ?? "UNPAID") as PaymentStatus;
  const normalizedMethod = (paymentMethod?.toUpperCase() ?? "ONSITE") as PaymentMethod;
  const methodLabel = METHOD_LABELS[normalizedMethod] ?? METHOD_LABELS.ONSITE;
  const formattedUpper = formatRupiah(EVENT_HTM_AMOUNT).toUpperCase();

  switch (normalizedStatus) {
    case "PAID":
      return {
        status: "PAID",
        method: normalizedMethod,
        label: `HTM LUNAS • ${formattedUpper}`,
        shortLabel: "LUNAS",
        methodLabel,
        tone: "paid",
        badgeClass:
          "bg-emerald-500/15 text-emerald-400 border border-emerald-500/35",
        ticketBarClass:
          "bg-emerald-500/15 border-emerald-500/40 text-emerald-300",
      };
    case "PENDING":
      return {
        status: "PENDING",
        method: normalizedMethod,
        label: "MENUNGGU PEMBAYARAN",
        shortLabel: "PENDING",
        methodLabel,
        tone: "pending",
        badgeClass:
          "bg-amber-500/15 text-amber-400 border border-amber-500/35",
        ticketBarClass:
          "bg-amber-500/15 border-amber-500/40 text-amber-300",
      };
    case "EXPIRED":
      return {
        status: "EXPIRED",
        method: normalizedMethod,
        label: "PEMBAYARAN KADALUARSA",
        shortLabel: "KADALUARSA",
        methodLabel,
        tone: "expired",
        badgeClass:
          "bg-rose-500/15 text-rose-400 border border-rose-500/35",
        ticketBarClass:
          "bg-rose-500/15 border-rose-500/40 text-rose-300",
      };
    case "UNPAID":
    default:
      return {
        status: "UNPAID",
        method: normalizedMethod,
        label: `BELUM BAYAR • ${formattedUpper}`,
        shortLabel: "BELUM BAYAR",
        methodLabel,
        tone: "unpaid",
        badgeClass:
          "bg-amber-500/15 text-amber-400 border border-amber-500/35",
        ticketBarClass:
          "bg-[#14202C] border-[#F59E0B]/50 text-[#F59E0B]",
      };
  }
}

export interface InitializePaymentInput {
  ticketCode: string;
  fullName: string;
  amount?: number;
  whatsapp?: string | null;
}

export interface InitializePaymentResult {
  mode: PaymentMode;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  paymentRef?: string;
  qrImageUrl?: string;
  snapToken?: string;
  redirectUrl?: string;
}

/**
 * Kerangka inisialisasi pembayaran peserta.
 * Saat ACTIVE_PAYMENT_MODE === "ONSITE_ONLY", langsung mengembalikan mode onsite UNPAID.
 * Siap diperluas untuk menghasilkan qrImageUrl (QRIS_STATIC) atau snapToken/redirectUrl (PAYMENT_GATEWAY).
 */
export async function initializeParticipantPayment(
  input: InitializePaymentInput
): Promise<InitializePaymentResult> {
  const amount = input.amount ?? EVENT_HTM_AMOUNT;

  if (ACTIVE_PAYMENT_MODE === "QRIS_STATIC") {
    return {
      mode: "QRIS_STATIC",
      method: "QRIS_STATIC",
      status: "PENDING",
      amount,
      qrImageUrl: "/images/payment/qris-static.png",
    };
  }

  if (ACTIVE_PAYMENT_MODE === "PAYMENT_GATEWAY") {
    return {
      mode: "PAYMENT_GATEWAY",
      method: "PAYMENT_GATEWAY",
      status: "PENDING",
      amount,
      paymentRef: `HTM-${input.ticketCode}`,
    };
  }

  return {
    mode: "ONSITE_ONLY",
    method: "ONSITE",
    status: "UNPAID",
    amount,
  };
}
