/**
 * Pluggable WhatsApp Gateway Adapter
 * Default provider: Fonnte REST API (https://api.fonnte.com/send)
 *
 * Dirancang agar pengiriman pesan dapat bekerja secara graceful fallback
 * tanpa menggagalkan transaksi pendaftaran peserta meskipun gateway eksternal sedang offline.
 */

import { normalizePaymentMethod, PAYMENT_CONFIG } from "@/lib/payment";

export interface WhatsappParticipantData {
  fullName: string;
  ticketCode: string;
  division: string;
  generation: string;
  whatsapp?: string | null;
  paymentMethod?: string | null;
}

export interface WhatsappSettingsData {
  eventDateDisplay: string;
  eventTimeDisplay: string;
  eventLocation: string;
}

export interface SendWhatsappResult {
  sent: boolean;
  skipped?: boolean;
  reason?: string;
  error?: string;
  response?: unknown;
}

/**
 * Menyusun template pesan WhatsApp resmi MUBES SABA EXPLOIT 2026
 */
export function composeTicketWhatsappMessage(
  participant: WhatsappParticipantData,
  settings: WhatsappSettingsData,
  appUrl: string
): string {
  const eventDate = settings.eventDateDisplay || "Senin, 28 Desember 2026";
  const eventTime = settings.eventTimeDisplay || "09.00 WIB – Selesai";
  const eventLocation =
    settings.eventLocation || "SMA Negeri 1 Bantul (Ruang Pringgodani)";

  const paymentMethod = normalizePaymentMethod(participant.paymentMethod);
  const htmLine =
    paymentMethod === "QRIS"
      ? "• *HTM:* Radiant Pass (Rp 20.000 — QRIS, cek kode QR & kirim bukti di link E-Ticket)"
      : "• *HTM:* Radiant Pass (Rp 20.000 — bayar tunai langsung di tempat)";

  return (
    `*KONFIRMASI KEHADIRAN • MUBES SABA EXPLOIT 2026*\n` +
    `_One Vision, Timeless Memories_\n\n` +
    `Halo *${participant.fullName}*,\n` +
    `Registrasi kehadiranmu telah tercatat. Berikut detail akses resmimu:\n\n` +
    `• *Kode Tiket:* \`${participant.ticketCode}\`\n` +
    `• *Identitas:* ${participant.generation} • ${participant.division}\n` +
    `${htmLine}\n\n` +
    `*WAKTU & LOKASI ACARA*\n` +
    `• *Hari/Tanggal:* ${eventDate}\n` +
    `• *Waktu:* ${eventTime}\n` +
    `• *Tempat:* ${eventLocation}\n\n` +
    `*AKSES E-TICKET QR RESMI*\n` +
    `Buka tautan berikut dan tunjukkan kode QR saat registrasi ulang di lokasi:\n` +
    `${appUrl}/tiket/${participant.ticketCode}\n\n` +
    `Sampai jumpa di Ruang Pringgodani!\n` +
    `— Panitia Mubes Saba ExploIT 2026`
  );
}

/**
 * Mengirimkan pesan WhatsApp via Fonnte REST API dengan timeout 10 detik dan graceful fallback
 */
async function postFonnteMessage(options: {
  target: string;
  message: string;
  imageUrl?: string;
}): Promise<SendWhatsappResult> {
  const fonnteToken = process.env.FONNTE_TOKEN?.trim() || "";
  const apiUrl =
    process.env.FONNTE_API_URL?.trim() || "https://api.fonnte.com/send";

  if (!fonnteToken || fonnteToken.includes("isi_token_")) {
    console.warn(
      "[WhatsApp Adapter] FONNTE_TOKEN belum dikonfigurasi, pengiriman dilewati (graceful fallback)."
    );
    return {
      sent: false,
      skipped: true,
      reason: "FONNTE_TOKEN belum dikonfigurasi.",
    };
  }

  const formData = new FormData();
  formData.append("target", options.target);
  formData.append("message", options.message);
  formData.append("countryCode", "62");
  formData.append("preview", "true");

  if (options.imageUrl) {
    formData.append("url", options.imageUrl);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Authorization: fonnteToken,
      },
      body: formData,
      signal: controller.signal,
    });

    const responseData = await response.json().catch(() => null);

    const fonnteRejected =
      responseData &&
      typeof responseData === "object" &&
      "status" in responseData &&
      (responseData as { status?: unknown }).status === false;

    if (!response.ok || fonnteRejected) {
      const reason =
        responseData &&
        typeof responseData === "object" &&
        ("reason" in responseData || "detail" in responseData)
          ? String(
              (responseData as { reason?: unknown; detail?: unknown }).reason ??
                (responseData as { reason?: unknown; detail?: unknown }).detail
            )
          : JSON.stringify(responseData);
      console.error("[WhatsApp Adapter] Gagal mengirim pesan via Fonnte:", responseData);
      return {
        sent: false,
        error: `Fonnte error (HTTP ${response.status}): ${reason}`,
      };
    }

    return {
      sent: true,
      response: responseData,
    };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.error("[WhatsApp Adapter] Pengecualian jaringan saat menghubungi gateway:", errorMessage);
    return {
      sent: false,
      error: errorMessage,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Mengirimkan E-Ticket via WhatsApp Gateway Adapter (Fonnte Ready)
 */
export async function sendTicketWhatsapp(
  participant: WhatsappParticipantData,
  settings: WhatsappSettingsData
): Promise<SendWhatsappResult> {
  const targetWhatsapp = participant.whatsapp?.trim();

  if (!targetWhatsapp) {
    return {
      sent: false,
      skipped: true,
      reason: "Nomor WhatsApp tidak tersedia (tamu OTS).",
    };
  }

  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL || "https://mubes-2026.vercel.app"
  ).replace(/\/$/, "");
  const sendImage = process.env.FONNTE_SEND_IMAGE === "true";
  const message = composeTicketWhatsappMessage(participant, settings, appUrl);

  return postFonnteMessage({
    target: targetWhatsapp,
    message,
    imageUrl: sendImage
      ? `${appUrl}/api/ticket-image/${participant.ticketCode}`
      : undefined,
  });
}

export interface TreasurerProofNotificationData {
  fullName: string;
  ticketCode: string;
  division: string;
  generation: string;
  uploadedAt: Date;
}

/**
 * Mengirimkan notifikasi teks otomatis via Fonnte ke WhatsApp Bendahara
 * saat peserta mengunggah screenshot bukti pembayaran QRIS.
 */
export async function sendPaymentProofNotificationToTreasurer(
  data: TreasurerProofNotificationData
): Promise<SendWhatsappResult> {
  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL || "https://mubes-2026.vercel.app"
  ).replace(/\/$/, "");

  const uploadedAtWib = `${new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(data.uploadedAt)} WIB`;

  const message =
    `*BUKTI BAYAR QRIS BARU — MUBES 2026*\n\n` +
    `• *Nama Peserta:* ${data.fullName}\n` +
    `• *Angkatan/Divisi:* ${data.generation} • ${data.division}\n` +
    `• *Kode Tiket:* \`${data.ticketCode}\`\n` +
    `• *Nominal:* Rp 20.000\n` +
    `• *Waktu Unggah:* ${uploadedAtWib}\n\n` +
    `Silakan buka ${appUrl}/panitia/dashboard untuk mengecek screenshot bukti bayar dan menekan tombol *Tandai Lunas*.`;

  return postFonnteMessage({
    target: PAYMENT_CONFIG.confirmationWhatsapp,
    message,
  });
}
