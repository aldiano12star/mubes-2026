"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Participant } from "@prisma/client";
import {
  Users,
  Search,
  UserPlus,
  CheckCircle2,
  Utensils,
  Gift,
  ExternalLink,
  X,
  Loader2,
  Send,
  Wallet,
  Eye,
  Image as ImageIcon,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/components/ui/Toast";
import {
  toggleParticipantStatusAction,
  resendPanitiaWhatsappAction,
  togglePaymentStatusAction,
} from "@/actions/panitia.actions";
import { ALL_GENERATIONS, type Generation } from "@/lib/constants";
import { getPaymentStatusMeta } from "@/lib/payment";

interface ParticipantsTablePanelProps {
  participants: Participant[];
  onOpenOtsModal: () => void;
  onSelectForControl?: (participant: Participant) => void;
}

type StatusFilter = "all" | "checkedIn" | "notCheckedIn" | "ots";
type PaymentFilter = "all" | "paid" | "unpaid";

export function ParticipantsTablePanel({
  participants,
  onOpenOtsModal,
  onSelectForControl,
}: ParticipantsTablePanelProps) {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("all");
  const [genFilter, setGenFilter] = useState<string>("all");
  const [loadingRowId, setLoadingRowId] = useState<string | null>(null);
  const [proofModalParticipant, setProofModalParticipant] =
    useState<Participant | null>(null);

  const handleResendWhatsapp = async (p: Participant) => {
    const key = `${p.id}-resendWa`;
    setLoadingRowId(key);
    try {
      const res = await resendPanitiaWhatsappAction(p.id);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.error);
      }
    } catch {
      toast.error("Gagal menghubungi server saat mengirim WhatsApp.");
    } finally {
      setLoadingRowId(null);
    }
  };

  const handleTogglePayment = async (p: Participant) => {
    const key = `${p.id}-paymentStatus`;
    setLoadingRowId(key);
    try {
      const res = await togglePaymentStatusAction(p.id);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.error);
      }
    } catch {
      toast.error("Gagal menghubungi server saat memperbarui status HTM.");
    } finally {
      setLoadingRowId(null);
    }
  };

  // ── HUKUM DERIVED STATE: Filter murni dihitung melalui useMemo ──
  const filteredParticipants = useMemo(() => {
    return participants.filter((p) => {
      // Filter teks pencarian (Nama / Kode Tiket / WhatsApp)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = p.fullName.toLowerCase().includes(q);
        const matchCode = p.ticketCode.toLowerCase().includes(q);
        const matchWa = p.whatsapp?.includes(q);
        if (!matchName && !matchCode && !matchWa) return false;
      }

      // Filter status kehadiran / OTS
      if (statusFilter === "checkedIn" && !p.isCheckedIn) return false;
      if (statusFilter === "notCheckedIn" && p.isCheckedIn) return false;
      if (statusFilter === "ots" && !p.isOnTheSpot) return false;

      // Filter status pembayaran HTM
      if (paymentFilter === "paid" && p.paymentStatus !== "PAID") return false;
      if (paymentFilter === "unpaid" && p.paymentStatus === "PAID") return false;

      // Filter generasi
      if (genFilter !== "all" && p.generation !== genFilter) return false;

      return true;
    });
  }, [participants, searchQuery, statusFilter, paymentFilter, genFilter]);

  // Handler toggle status cepat langsung dari baris tabel
  const handleToggle = async (
    participantId: string,
    field: "isCheckedIn" | "hasConsumed" | "hasSouvenir",
    currentValue: boolean
  ) => {
    setLoadingRowId(`${participantId}-${field}`);

    try {
      const response = await toggleParticipantStatusAction({
        participantId,
        field,
        value: !currentValue,
      });

      if (!response.success) {
        toast.error(response.error);
        return;
      }

      toast.success(response.message);
      router.refresh();
    } catch (err) {
      console.error("[Table Toggle Error]:", err);
      toast.error("Gagal memperbarui status.");
    } finally {
      setLoadingRowId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── HEADER FILTER & AKSI UTAMA ── */}
      <div className="border border-zinc-800 bg-zinc-900/90 rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-zinc-300" />
            <h2 className="font-semibold text-base sm:text-lg text-zinc-100">
              Daftar Peserta ({filteredParticipants.length} dari {participants.length})
            </h2>
          </div>

          {/* Tombol Utama: + Daftar On-The-Spot (OTS) */}
          <button
            type="button"
            onClick={onOpenOtsModal}
            className="min-h-[44px] px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-medium text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs self-start md:self-auto"
          >
            <UserPlus className="h-4 w-4 shrink-0" />
            <span>+ Daftar On-The-Spot (OTS)</span>
          </button>
        </div>

        {/* Baris Filter Multi-Kriteria */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-2 border-t border-zinc-800/80">
          {/* 1. Pencarian Input */}
          <div className="lg:col-span-4 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, kode tiket (014), atau WhatsApp..."
              className="w-full min-h-[44px] pl-4 pr-10 py-2 bg-zinc-950 border border-zinc-800 rounded-lg hover:border-zinc-700 focus:border-rose-500 focus:outline-hidden text-zinc-100 text-xs transition-colors placeholder:text-zinc-500"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500 pointer-events-none" />
            )}
          </div>

          {/* 2. Filter Status Kehadiran */}
          <div className="lg:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="w-full min-h-[44px] px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-lg hover:border-zinc-700 focus:border-rose-500 focus:outline-hidden text-zinc-200 text-xs transition-colors cursor-pointer"
            >
              <option value="all">Semua Kehadiran</option>
              <option value="checkedIn">Sudah Hadir</option>
              <option value="notCheckedIn">Belum Hadir</option>
              <option value="ots">Tamu OTS Saja</option>
            </select>
          </div>

          {/* 3. Filter Status Pembayaran HTM */}
          <div className="lg:col-span-3">
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value as PaymentFilter)}
              className="w-full min-h-[44px] px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-lg hover:border-zinc-700 focus:border-rose-500 focus:outline-hidden text-zinc-200 text-xs transition-colors cursor-pointer"
            >
              <option value="all">Semua Status HTM</option>
              <option value="paid">Lunas</option>
              <option value="unpaid">Belum Bayar</option>
            </select>
          </div>

          {/* 4. Filter Generasi */}
          <div className="lg:col-span-2">
            <select
              value={genFilter}
              onChange={(e) => setGenFilter(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-lg hover:border-zinc-700 focus:border-rose-500 focus:outline-hidden text-zinc-200 text-xs transition-colors cursor-pointer"
            >
              <option value="all">Semua Generasi</option>
              {ALL_GENERATIONS.map((gen: Generation) => (
                <option key={gen} value={gen}>
                  {gen}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ── TABEL DATA PESERTA RESPONSIF ── */}
      <div className="border border-zinc-800 bg-zinc-900/90 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/80 text-zinc-400 font-medium">
                <th className="py-3.5 px-4 font-mono">Kode</th>
                <th className="py-3.5 px-4">Nama Lengkap</th>
                <th className="py-3.5 px-4">Generasi / Divisi</th>
                <th className="py-3.5 px-4">WhatsApp</th>
                <th className="py-3.5 px-4 text-center">Status HTM</th>
                <th className="py-3.5 px-4 text-center">Status Hadir</th>
                <th className="py-3.5 px-4 text-center">Konsumsi</th>
                <th className="py-3.5 px-4 text-center">Suvenir</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredParticipants.length > 0 ? (
                filteredParticipants.map((p) => {
                  const isLoadingHadir =
                    loadingRowId === `${p.id}-isCheckedIn`;
                  const isLoadingKonsumsi =
                    loadingRowId === `${p.id}-hasConsumed`;
                  const isLoadingSuvenir =
                    loadingRowId === `${p.id}-hasSouvenir`;
                  const isLoadingPayment =
                    loadingRowId === `${p.id}-paymentStatus`;
                  const paymentMeta = getPaymentStatusMeta(
                    p.paymentStatus,
                    p.paymentMethod
                  );
                  const isPaid = p.paymentStatus === "PAID";

                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-zinc-800/40 transition-colors"
                    >
                      {/* Kode Tiket */}
                      <td className="py-3 px-4 font-mono font-bold text-rose-400 whitespace-nowrap">
                        {p.ticketCode}
                      </td>

                      {/* Nama & Tag OTS */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-zinc-100">
                            {p.fullName}
                          </span>
                          {p.isOnTheSpot && (
                            <span className="px-1.5 py-0.5 bg-amber-500/15 text-amber-400 border border-amber-500/30 rounded text-[9px] font-bold uppercase">
                              OTS
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Generasi & Divisi */}
                      <td className="py-3 px-4 whitespace-nowrap text-zinc-300">
                        <span className="font-medium text-zinc-100">
                          {p.generation}
                        </span>{" "}
                        <span className="text-zinc-600">•</span>{" "}
                        <span>{p.division}</span>
                      </td>

                      {/* WhatsApp */}
                      <td className="py-3 px-4 font-mono text-zinc-400 whitespace-nowrap">
                        {p.whatsapp ? `+${p.whatsapp}` : "-"}
                      </td>

                      {/* Status HTM & Tombol Cepat */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="inline-flex flex-col items-center gap-1.5">
                          <div className="inline-flex items-center gap-1">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider ${paymentMeta.methodBadgeClass}`}
                            >
                              {paymentMeta.methodShortLabel}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                                isPaid
                                  ? paymentMeta.badgeClass
                                  : "bg-amber-500/15 text-amber-400 border border-amber-500/35"
                              }`}
                            >
                              {paymentMeta.shortLabel}
                            </span>
                          </div>
                          {p.paymentProofUrl && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-sky-500/15 text-sky-300 border border-sky-500/35 inline-flex items-center gap-1">
                              <ImageIcon className="h-3 w-3 shrink-0" />
                              <span>Bukti QRIS Tersedia</span>
                            </span>
                          )}
                          <div className="inline-flex items-center gap-1.5">
                            {p.paymentProofUrl && (
                              <button
                                type="button"
                                onClick={() => setProofModalParticipant(p)}
                                className="min-h-[44px] px-2.5 py-1 bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/35 rounded text-[11px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5 shrink-0" />
                                <span>Lihat Bukti</span>
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isLoadingPayment}
                              onClick={() => handleTogglePayment(p)}
                              className="min-h-[44px] px-2.5 py-1 bg-zinc-950 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 hover:border-zinc-700 rounded text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {isLoadingPayment ? (
                                <Loader2 className="h-3 w-3 animate-spin shrink-0" />
                              ) : (
                                <Wallet className="h-3 w-3 shrink-0" />
                              )}
                              <span>{isPaid ? "Batalkan Lunas" : "Tandai Lunas"}</span>
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* Toggle Hadir */}
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          disabled={isLoadingHadir}
                          onClick={() =>
                            handleToggle(p.id, "isCheckedIn", p.isCheckedIn)
                          }
                          className={`min-h-[36px] px-3 py-1 rounded text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                            p.isCheckedIn
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                              : "bg-zinc-950 text-zinc-400 border border-zinc-800 hover:border-zinc-700"
                          }`}
                        >
                          {isLoadingHadir ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          <span>{p.isCheckedIn ? "Hadir" : "Belum"}</span>
                        </button>
                      </td>

                      {/* Toggle Konsumsi */}
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          disabled={isLoadingKonsumsi}
                          onClick={() =>
                            handleToggle(p.id, "hasConsumed", p.hasConsumed)
                          }
                          className={`min-h-[36px] px-3 py-1 rounded text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                            p.hasConsumed
                              ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                              : "bg-zinc-950 text-zinc-400 border border-zinc-800 hover:border-zinc-700"
                          }`}
                        >
                          {isLoadingKonsumsi ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Utensils className="h-3.5 w-3.5" />
                          )}
                          <span>{p.hasConsumed ? "Sudah" : "Belum"}</span>
                        </button>
                      </td>

                      {/* Toggle Suvenir */}
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          disabled={isLoadingSuvenir}
                          onClick={() =>
                            handleToggle(p.id, "hasSouvenir", p.hasSouvenir)
                          }
                          className={`min-h-[36px] px-3 py-1 rounded text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                            p.hasSouvenir
                              ? "bg-sky-500/15 text-sky-400 border border-sky-500/30"
                              : "bg-zinc-950 text-zinc-400 border border-zinc-800 hover:border-zinc-700"
                          }`}
                        >
                          {isLoadingSuvenir ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Gift className="h-3.5 w-3.5" />
                          )}
                          <span>{p.hasSouvenir ? "Sudah" : "Belum"}</span>
                        </button>
                      </td>

                      {/* Aksi */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          {p.whatsapp && (
                            <button
                              type="button"
                              disabled={loadingRowId === `${p.id}-resendWa`}
                              onClick={() => handleResendWhatsapp(p)}
                              className="min-h-[36px] px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 text-sky-400 border border-zinc-700 rounded text-xs inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                              title="Kirim ulang E-Ticket ke WhatsApp peserta"
                            >
                              {loadingRowId === `${p.id}-resendWa` ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                              ) : (
                                <Send className="h-3.5 w-3.5 shrink-0" />
                              )}
                              <span>WA</span>
                            </button>
                          )}
                          {onSelectForControl && (
                            <button
                              type="button"
                              onClick={() => onSelectForControl(p)}
                              className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 rounded text-xs transition-colors cursor-pointer"
                              title="Buka panel kontrol scanner untuk peserta ini"
                            >
                              Kontrol
                            </button>
                          )}
                          <Link
                            href={`/tiket/${p.ticketCode}`}
                            target="_blank"
                            className="p-1.5 text-zinc-400 hover:text-zinc-100 transition-colors"
                            title="Buka pratinjau E-Ticket"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={9}
                    className="py-8 px-4 text-center text-zinc-500 font-mono text-xs"
                  >
                    Tidak ada peserta yang cocok dengan kriteria pencarian / filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Pratinjau Screenshot Bukti Bayar QRIS */}
      <Modal
        isOpen={Boolean(proofModalParticipant)}
        onClose={() => setProofModalParticipant(null)}
        title={
          proofModalParticipant
            ? `Bukti Pembayaran • ${proofModalParticipant.fullName}`
            : "Bukti Pembayaran"
        }
        description={
          proofModalParticipant
            ? `${proofModalParticipant.ticketCode} • ${proofModalParticipant.generation} • ${proofModalParticipant.division}`
            : undefined
        }
        footer={
          proofModalParticipant && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setProofModalParticipant(null)}
                className="min-h-[44px] px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 rounded-lg text-xs font-medium cursor-pointer"
              >
                Tutup
              </button>
              {proofModalParticipant.paymentStatus !== "PAID" ? (
                <button
                  type="button"
                  disabled={
                    loadingRowId === `${proofModalParticipant.id}-paymentStatus`
                  }
                  onClick={async () => {
                    const target = proofModalParticipant;
                    await handleTogglePayment(target);
                    setProofModalParticipant(null);
                  }}
                  className="min-h-[44px] px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {loadingRowId ===
                  `${proofModalParticipant.id}-paymentStatus` ? (
                    <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  )}
                  <span>Tandai Lunas Sekarang</span>
                </button>
              ) : (
                <span className="min-h-[44px] px-4 py-2 bg-emerald-500/15 text-emerald-400 border border-emerald-500/35 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Sudah Lunas</span>
                </span>
              )}
            </div>
          )
        }
      >
        {proofModalParticipant && (
          <div className="space-y-3">
            {proofModalParticipant.paymentProofUploadedAt && (
              <p className="font-mono text-xs text-zinc-400">
                Diunggah pada:{" "}
                <strong className="text-zinc-200">
                  {new Intl.DateTimeFormat("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    timeZone: "Asia/Jakarta",
                  }).format(
                    new Date(proofModalParticipant.paymentProofUploadedAt)
                  )}{" "}
                  WIB
                </strong>
              </p>
            )}
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-2 flex items-center justify-center">
              {proofModalParticipant.paymentProofUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={proofModalParticipant.paymentProofUrl}
                  alt={`Bukti pembayaran QRIS ${proofModalParticipant.ticketCode}`}
                  className="max-h-[60vh] w-auto object-contain rounded"
                />
              ) : (
                <p className="text-xs text-zinc-500 py-8">
                  Gambar bukti pembayaran tidak tersedia.
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
