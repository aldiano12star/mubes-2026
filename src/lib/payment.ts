/**
 * Konfigurasi & Helper Pembayaran HTM Terpusat (MUBES SABA EXPLOIT 2026)
 * Mendukung 2 metode: QRIS ("QRIS") dan Bayar Langsung di Tempat ("ONSITE").
 */

export type PaymentMethod = "QRIS" | "ONSITE";
export type PaymentStatus = "UNPAID" | "PAID";

export const EVENT_HTM_AMOUNT = 20000;

export const PAYMENT_CONFIG = {
  confirmationWhatsapp:
    process.env.NEXT_PUBLIC_FINANCE_WA || "6289525977979",
} as const;

/**
 * Memformat angka nominal ke format Rupiah Indonesia (contoh: Rp 20.000)
 */
export function formatRupiah(amount: number = EVENT_HTM_AMOUNT): string {
  return `Rp ${new Intl.NumberFormat("id-ID").format(amount)}`;
}

/**
 * Normalisasi metode pembayaran dari database/input
 */
export function normalizePaymentMethod(method?: string | null): PaymentMethod {
  const upper = method?.trim().toUpperCase();
  if (upper === "QRIS" || upper === "QRIS_STATIC") return "QRIS";
  return "ONSITE";
}

/**
 * Mengembalikan label metode pembayaran yang ramah dibaca
 */
export function getPaymentMethodLabel(method?: string | null): string {
  const normalized = normalizePaymentMethod(method);
  switch (normalized) {
    case "QRIS":
      return "QRIS";
    case "ONSITE":
    default:
      return "Bayar Langsung di Tempat";
  }
}

/**
 * Mengembalikan label ringkas metode pembayaran untuk badge tabel/dashboard
 */
export function getPaymentMethodShortLabel(method?: string | null): string {
  const normalized = normalizePaymentMethod(method);
  switch (normalized) {
    case "QRIS":
      return "QRIS";
    case "ONSITE":
    default:
      return "BAYAR DI TEMPAT";
  }
}

export interface PaymentStatusMeta {
  status: PaymentStatus;
  method: PaymentMethod;
  label: string;
  shortLabel: string;
  methodLabel: string;
  methodShortLabel: string;
  methodBadgeClass: string;
  tone: "paid" | "pending" | "onsite";
  badgeClass: string;
}

const METHOD_BADGE_CLASSES: Record<PaymentMethod, string> = {
  QRIS: "bg-purple-500/15 text-purple-300 border border-purple-500/35",
  ONSITE: "bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/35",
};

/**
 * Mengembalikan label bersih dan variasi warna badge UI berdasarkan status & metode pembayaran.
 */
export function getPaymentStatusMeta(
  paymentStatus?: string | null,
  paymentMethod?: string | null
): PaymentStatusMeta {
  const normalizedStatus: PaymentStatus =
    paymentStatus?.trim().toUpperCase() === "PAID" ? "PAID" : "UNPAID";
  const normalizedMethod = normalizePaymentMethod(paymentMethod);
  const methodLabel = getPaymentMethodLabel(normalizedMethod);
  const methodShortLabel = getPaymentMethodShortLabel(normalizedMethod);
  const methodBadgeClass = METHOD_BADGE_CLASSES[normalizedMethod];
  const formattedUpper = formatRupiah(EVENT_HTM_AMOUNT).toUpperCase();

  if (normalizedStatus === "PAID") {
    return {
      status: "PAID",
      method: normalizedMethod,
      label: `HTM LUNAS • ${formattedUpper}`,
      shortLabel: "LUNAS",
      methodLabel,
      methodShortLabel,
      methodBadgeClass,
      tone: "paid",
      badgeClass:
        "bg-emerald-500/15 text-emerald-400 border border-emerald-500/35",
    };
  }

  if (normalizedMethod === "QRIS") {
    return {
      status: "UNPAID",
      method: "QRIS",
      label: `MENUNGGU PEMBAYARAN QRIS • ${formattedUpper}`,
      shortLabel: "BELUM BAYAR",
      methodLabel,
      methodShortLabel,
      methodBadgeClass,
      tone: "pending",
      badgeClass:
        "bg-amber-500/15 text-amber-400 border border-amber-500/35",
    };
  }

  return {
    status: "UNPAID",
    method: "ONSITE",
    label: `BAYAR LANGSUNG DI TEMPAT • ${formattedUpper}`,
    shortLabel: "BELUM BAYAR",
    methodLabel,
    methodShortLabel,
    methodBadgeClass,
    tone: "onsite",
    badgeClass:
      "bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/40",
  };
}
