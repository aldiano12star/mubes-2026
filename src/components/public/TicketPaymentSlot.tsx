"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  QrCode,
  Banknote,
  CheckCircle2,
  Download,
  Upload,
  Loader2,
  RefreshCw,
  Clock,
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
  generation?: string;
  division?: string;
  paymentStatus: string;
  paymentMethod: string;
  qrisImageUrl?: string | null;
  paymentProofUrl?: string | null;
  paymentProofUploadedAt?: string | null;
  amount?: number;
}

const MAX_PROOF_WIDTH = 900;
const MAX_PROOF_DATA_URL_LENGTH = 500_000;

/**
 * Mengompresi file gambar di browser menggunakan <canvas> ke format JPEG (lebar maks 900px, kualitas 0.75).
 */
async function compressImageToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new window.Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Gagal membaca file gambar."));
      image.src = objectUrl;
    });

    const scale = img.width > MAX_PROOF_WIDTH ? MAX_PROOF_WIDTH / img.width : 1;
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Browser tidak mendukung kompresi gambar.");
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    let compressed = canvas.toDataURL("image/jpeg", 0.75);
    if (compressed.length > MAX_PROOF_DATA_URL_LENGTH) {
      compressed = canvas.toDataURL("image/jpeg", 0.55);
    }
    if (compressed.length > MAX_PROOF_DATA_URL_LENGTH) {
      throw new Error("Ukuran gambar terlalu besar setelah dikompresi.");
    }

    return compressed;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Panel Panduan Pembayaran HTM di halaman E-Ticket.
 * Menampilkan konfirmasi lunas jika PAID, upload bukti QRIS jika QRIS UNPAID, atau panduan bayar di tempat.
 */
export function TicketPaymentSlot({
  ticketCode,
  fullName,
  generation,
  division,
  paymentStatus,
  paymentMethod,
  qrisImageUrl = null,
  paymentProofUrl = null,
  paymentProofUploadedAt = null,
  amount = EVENT_HTM_AMOUNT,
}: TicketPaymentSlotProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadedProofUrl, setUploadedProofUrl] = useState<string | null>(
    paymentProofUrl
  );
  const [uploadedAt, setUploadedAt] = useState<string | null>(
    paymentProofUploadedAt
  );
  const [selectedPreviewUrl, setSelectedPreviewUrl] = useState<string | null>(
    null
  );
  const [isCompressing, setIsCompressing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isReplacing, setIsReplacing] = useState(false);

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
    const identityLine =
      [generation, division].filter(Boolean).join(" • ") || "-";
    const emergencyWaText = encodeURIComponent(
      `Halo Bendahara Mubes Saba ExploIT 2026,\nSaya mengalami kendala saat mengunggah bukti bayar QRIS (${formattedAmount}):\n• Nama Peserta: ${fullName}\n• Angkatan/Divisi: ${identityLine}\n• Kode Tiket: ${ticketCode}`
    );
    const emergencyWaHref = `https://wa.me/${PAYMENT_CONFIG.confirmationWhatsapp}?text=${emergencyWaText}`;

    const hasUploadedProof = Boolean(uploadedProofUrl);
    const showUploadForm = !hasUploadedProof || isReplacing;

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        toast.error("Pilih file gambar screenshot (PNG/JPG/WebP).");
        return;
      }

      setIsCompressing(true);
      try {
        const compressed = await compressImageToDataUrl(file);
        setSelectedPreviewUrl(compressed);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Gagal memproses gambar bukti pembayaran.";
        toast.error(msg);
      } finally {
        setIsCompressing(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    };

    const handleUploadSubmit = async () => {
      if (!selectedPreviewUrl) {
        toast.error("Pilih screenshot bukti pembayaran terlebih dahulu.");
        return;
      }

      setIsUploading(true);
      try {
        const res = await fetch(
          `/api/tickets/${encodeURIComponent(ticketCode)}/proof`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ proofDataUrl: selectedPreviewUrl }),
          }
        );

        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) {
          toast.error(
            json?.error || "Gagal mengunggah bukti pembayaran. Coba lagi."
          );
          return;
        }

        setUploadedProofUrl(json.data?.paymentProofUrl ?? selectedPreviewUrl);
        setUploadedAt(
          json.data?.paymentProofUploadedAt ?? new Date().toISOString()
        );
        setSelectedPreviewUrl(null);
        setIsReplacing(false);
        toast.success(
          "Bukti pembayaran berhasil dikirim dan diteruskan ke bendahara!"
        );
        router.refresh();
      } catch {
        toast.error("Koneksi terputus saat mengunggah bukti pembayaran.");
      } finally {
        setIsUploading(false);
      }
    };

    const formattedUploadedTime = uploadedAt
      ? `${new Intl.DateTimeFormat("id-ID", {
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Asia/Jakarta",
        }).format(new Date(uploadedAt))} WIB`
      : null;

    return (
      <div className="border border-amber-500/40 bg-[#14202C] p-5 valo-chamfer-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <QrCode className="h-5 w-5 text-amber-400 shrink-0" />
            <span className="px-2.5 py-1 bg-amber-500/15 text-amber-300 border border-amber-500/35 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap truncate">
              {hasUploadedProof && !isReplacing
                ? "BUKTI TERKIRIM • MENUNGGU VERIFIKASI"
                : `MENUNGGU PEMBAYARAN QRIS • ${formattedUpper}`}
            </span>
          </div>
          <span className="font-mono text-[10px] font-bold text-amber-300 border border-amber-500/40 px-2 py-0.5 whitespace-nowrap shrink-0">
            {ticketCode}
          </span>
        </div>

        {/* Bagian 1: Scan & Unduh Kode QRIS Panitia */}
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

        {/* Bagian 2: Status Terunggah atau Form Upload Screenshot Bukti Bayar */}
        {!showUploadForm && uploadedProofUrl ? (
          <div className="bg-[#0F1923] border border-amber-500/35 p-4 space-y-3">
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-condensed font-bold uppercase text-sm text-amber-300 tracking-wide">
                  Bukti Pembayaran Diterima Sistem
                </p>
                <p className="font-sans text-xs text-ink-muted leading-relaxed">
                  Screenshot bukti pembayaran Anda sudah tersimpan dan notifikasi telah diteruskan ke bendahara untuk diverifikasi.
                  {formattedUploadedTime && (
                    <span className="block font-mono text-[11px] text-ink-subtle mt-1">
                      Diunggah: {formattedUploadedTime}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
              <div className="w-24 h-24 bg-[#14202C] border border-edge overflow-hidden shrink-0 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={uploadedProofUrl}
                  alt={`Bukti pembayaran ${ticketCode}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <button
                type="button"
                onClick={() => setIsReplacing(true)}
                className="min-h-[44px] w-full sm:w-auto px-4 py-2 bg-[#14202C] hover:bg-[#1C2C3C] border border-edge-strong text-white font-condensed font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RefreshCw className="h-4 w-4 text-[#00E5FF] shrink-0" />
                <span>Ganti / Unggah Ulang Bukti</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-[#0F1923] border border-edge p-4 space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              disabled={isCompressing || isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] w-full px-4 py-3 border border-dashed border-[#00E5FF]/50 hover:border-[#00E5FF] bg-[#14202C]/70 hover:bg-[#14202C] text-white font-condensed font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              {isCompressing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#00E5FF] shrink-0" />
                  <span>Memproses Gambar...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 text-[#00E5FF] shrink-0" />
                  <span>Pilih Screenshot Bukti Bayar</span>
                </>
              )}
            </button>

            {selectedPreviewUrl && (
              <div className="space-y-3 pt-1">
                <div className="bg-[#14202C] border border-edge p-2 flex flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedPreviewUrl}
                    alt="Pratinjau screenshot bukti pembayaran"
                    className="max-h-64 w-auto object-contain"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    disabled={isUploading || isCompressing}
                    onClick={handleUploadSubmit}
                    className="min-h-[44px] flex-1 px-4 py-2.5 bg-[#FF4655] hover:bg-[#e03543] text-white font-condensed font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                        <span>Mengirim Bukti...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 shrink-0" />
                        <span>Kirim Bukti Pembayaran</span>
                      </>
                    )}
                  </button>

                  {isReplacing && (
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => {
                        setSelectedPreviewUrl(null);
                        setIsReplacing(false);
                      }}
                      className="min-h-[44px] px-4 py-2.5 bg-[#14202C] hover:bg-[#1C2C3C] border border-edge text-ink-muted hover:text-white font-condensed font-bold text-xs uppercase tracking-wider cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Cadangan Darurat ke WA Bendahara */}
        <div className="pt-1 text-center">
          <a
            href={emergencyWaHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 font-sans text-xs text-ink-muted hover:text-white transition-colors underline underline-offset-4"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span>Kendala saat mengunggah? Hubungi Bendahara via WhatsApp</span>
          </a>
        </div>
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
