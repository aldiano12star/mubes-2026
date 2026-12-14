/**
 * Pluggable WhatsApp Gateway Adapter
 * Default provider: Fonnte REST API (https://api.fonnte.com/send)
 *
 * Dirancang agar pengiriman pesan dapat bekerja secara graceful fallback
 * tanpa menggagalkan transaksi pendaftaran peserta meskipun gateway eksternal sedang offline.
 */

import { normalizePaymentMethod } from "@/lib/payment";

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
    paymentMethod === "TRANSFER"
      ? "• *HTM:* Radiant Pass (Rp 20.000 — Transfer Bank, cek nomor rekening di link E-Ticket)"
      : paymentMethod === "QRIS"
        ? "• *HTM:* Radiant Pass (Rp 20.000 — QRIS, cek kode QR di link E-Ticket)"
        : "• *HTM:* Radiant Pass (Rp 20.000 — bayar tunai langsung saat Hari-H)";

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
 * Mengirimkan E-Ticket via WhatsApp Gateway Adapter (Fonnte Ready)
 */
export async function sendTicketWhatsapp(
  participant: WhatsappParticipantData,
  settings: WhatsappSettingsData
): Promise<SendWhatsappResult> {
  const targetWhatsapp = participant.whatsapp?.trim();

  // 1. Validasi keberadaan nomor WhatsApp (OTS bisa saja tanpa nomor WA)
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

  const fonnteToken = process.env.FONNTE_TOKEN?.trim() || "";
  const apiUrl =
    process.env.FONNTE_API_URL?.trim() || "https://api.fonnte.com/send";
  const sendImage = process.env.FONNTE_SEND_IMAGE === "true";

  // 2. Graceful fallback jika token belum diisi atau masih berupa nilai placeholder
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

  const message = composeTicketWhatsappMessage(participant, settings, appUrl);

  const formData = new FormData();
  formData.append("target", targetWhatsapp);
  formData.append("message", message);
  formData.append("countryCode", "62");
  formData.append("preview", "true");

  // Hanya kirim properti "url" jika akun Fonnte mendukung pengiriman gambar
  if (sendImage) {
    formData.append("url", `${appUrl}/api/ticket-image/${participant.ticketCode}`);
  }

  // 3. Panggilan API dengan timeout 10 detik agar tidak menggantung proses registrasi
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
