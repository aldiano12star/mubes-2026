import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { sendPaymentProofNotificationToTreasurer } from "@/lib/whatsapp";

const MAX_PROOF_DATA_URL_LENGTH = 500_000;
const VALID_IMAGE_DATA_URL_REGEX =
  /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i;

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const normalizedCode = decodeURIComponent(code).trim().toUpperCase();

    if (!normalizedCode) {
      return NextResponse.json(
        { success: false, error: "Kode tiket tidak valid." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    const proofDataUrl =
      body && typeof body === "object" && "proofDataUrl" in body
        ? (body as { proofDataUrl?: unknown }).proofDataUrl
        : null;

    if (
      typeof proofDataUrl !== "string" ||
      !proofDataUrl.startsWith("data:image/") ||
      !VALID_IMAGE_DATA_URL_REGEX.test(proofDataUrl)
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Format gambar bukti pembayaran tidak valid. Gunakan gambar JPEG, PNG, atau WebP.",
        },
        { status: 400 }
      );
    }

    if (proofDataUrl.length > MAX_PROOF_DATA_URL_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Ukuran gambar terlalu besar setelah dikompresi. Silakan pilih gambar lain yang lebih kecil.",
        },
        { status: 400 }
      );
    }

    const participant = await prisma.participant.findUnique({
      where: { ticketCode: normalizedCode },
      select: {
        id: true,
        ticketCode: true,
        fullName: true,
        division: true,
        generation: true,
      },
    });

    if (!participant) {
      return NextResponse.json(
        { success: false, error: "Tiket peserta tidak ditemukan." },
        { status: 404 }
      );
    }

    const uploadedAt = new Date();

    const updated = await prisma.participant.update({
      where: { id: participant.id },
      data: {
        paymentMethod: "QRIS",
        paymentProofUrl: proofDataUrl,
        paymentProofUploadedAt: uploadedAt,
      },
      select: {
        ticketCode: true,
        fullName: true,
        division: true,
        generation: true,
        paymentProofUrl: true,
        paymentProofUploadedAt: true,
      },
    });

    // Notifikasi non-blocking ke WhatsApp Bendahara via Fonnte
    try {
      await sendPaymentProofNotificationToTreasurer({
        fullName: updated.fullName,
        ticketCode: updated.ticketCode,
        division: updated.division,
        generation: updated.generation,
        uploadedAt: updated.paymentProofUploadedAt ?? uploadedAt,
      });
    } catch (waError) {
      console.warn(
        "[Proof Upload API] Notifikasi WhatsApp ke bendahara gagal (non-blocking):",
        waError
      );
    }

    try {
      revalidatePath(`/tiket/${updated.ticketCode}`, "page");
      revalidatePath("/panitia/dashboard", "page");
    } catch {
      // Abaikan jika dipanggil di luar konteks request Next.js
    }

    return NextResponse.json({
      success: true,
      message: "Bukti pembayaran QRIS berhasil diunggah dan diteruskan ke bendahara.",
      data: {
        paymentProofUrl: updated.paymentProofUrl,
        paymentProofUploadedAt:
          updated.paymentProofUploadedAt?.toISOString() ?? uploadedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("[Proof Upload API Error]:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Terjadi kesalahan saat menyimpan bukti pembayaran. Silakan coba lagi.",
      },
      { status: 500 }
    );
  }
}
