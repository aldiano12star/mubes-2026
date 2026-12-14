/**
 * Konfigurasi & Helper Pembayaran HTM Terpusat (MUBES SABA EXPLOIT 2026)
 * Mendukung 3 metode: Transfer Bank ("TRANSFER"), QRIS Statis ("QRIS"), dan Bayar Langsung Hari-H ("ONSITE").
 */

export type PaymentMethod = "TRANSFER" | "QRIS" | "ONSITE";
export type PaymentStatus = "UNPAID" | "PAID";

export const EVENT_HTM_AMOUNT = 20000;

export const PAYMENT_CONFIG = {
  bankName:
    process.env.NEXT_PUBLIC_BANK_NAME ||
    "BRI / BCA / Mandiri (Isi Nama Bank)",
  bankAccountNumber:
    process.env.NEXT_PUBLIC_BANK_ACCOUNT || "0000-0000-0000",
  bankAccountHolder:
    process.env.NEXT_PUBLIC_BANK_HOLDER || "Bendahara Mubes Saba ExploIT",
  confirmationWhatsapp:
    process.env.NEXT_PUBLIC_FINANCE_WA || "6289510228982",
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
  if (upper === "TRANSFER") return "TRANSFER";
  if (upper === "QRIS" || upper === "QRIS_STATIC") return "QRIS";
  return "ONSITE";
}

/**
 * Mengembalikan label metode pembayaran yang ramah dibaca
 */
export function getPaymentMethodLabel(method?: string | null): string {
  const normalized = normalizePaymentMethod(method);
  switch (normalized) {
    case "TRANSFER":
      return "Transfer Bank";
    case "QRIS":
      return "QRIS";
    case "ONSITE":
    default:
      return "Bayar Langsung Hari-H";
  }
}

/**
 * Mengembalikan label ringkas metode pembayaran untuk badge tabel/dashboard
 */
export function getPaymentMethodShortLabel(method?: string | null): string {
  const normalized = normalizePaymentMethod(method);
  switch (normalized) {
    case "TRANSFER":
      return "TRANSFER";
    case "QRIS":
      return "QRIS";
    case "ONSITE":
    default:
      return "HARI-H";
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
  TRANSFER: "bg-indigo-500/15 text-indigo-300 border border-indigo-500/35",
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

  if (normalizedMethod === "TRANSFER") {
    return {
      status: "UNPAID",
      method: "TRANSFER",
      label: `MENUNGGU TRANSFER • ${formattedUpper}`,
      shortLabel: "BELUM BAYAR",
      methodLabel,
      methodShortLabel,
      methodBadgeClass,
      tone: "pending",
      badgeClass:
        "bg-amber-500/15 text-amber-400 border border-amber-500/35",
    };
  }

  if (normalizedMethod === "QRIS") {
    return {
      status: "UNPAID",
      method: "QRIS",
      label: `MENUNGGU BAYAR QRIS • ${formattedUpper}`,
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
    label: `BAYAR LANGSUNG HARI-H • ${formattedUpper}`,
    shortLabel: "BELUM BAYAR",
    methodLabel,
    methodShortLabel,
    methodBadgeClass,
    tone: "onsite",
    badgeClass:
      "bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/40",
  };
}
