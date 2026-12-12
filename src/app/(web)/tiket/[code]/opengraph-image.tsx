import { ImageResponse } from "next/og";
import { prisma } from "@/lib/prisma";
import { EVENT_DEFAULTS } from "@/lib/constants";
import { getSabaLogoDataUri } from "@/lib/og";

export const dynamic = "force-dynamic";

export const alt = "E-Ticket Resmi Mubes Saba ExploIT 2026";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

function renderFallbackCard(logoDataUri: string | null) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0F1923",
          backgroundImage:
            "linear-gradient(to right, rgba(236, 232, 225, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(236, 232, 225, 0.04) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          padding: "48px 60px",
          position: "relative",
          fontFamily: "sans-serif",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "8px",
            display: "flex",
          }}
        >
          <div style={{ width: "780px", height: "8px", backgroundColor: "#FF4655" }} />
          <div style={{ width: "420px", height: "8px", backgroundColor: "#00E5FF" }} />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          {logoDataUri ? (
            <img
              src={logoDataUri}
              alt="Logo Saba ExploIT"
              width={64}
              height={64}
              style={{ display: "flex", objectFit: "contain" }}
            />
          ) : (
            <div
              style={{
                display: "flex",
                width: "64px",
                height: "64px",
                backgroundColor: "#FF4655",
                color: "#FFFFFF",
                fontSize: "26px",
                fontWeight: 900,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              SE
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div
              style={{
                display: "flex",
                fontSize: "20px",
                fontWeight: 800,
                color: "#ECE8E1",
                letterSpacing: "3px",
              }}
            >
              SABA EXPLOIT • PROTOCOL: VALORANT
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "13px",
                fontWeight: 700,
                color: "#8B97A4",
                letterSpacing: "2px",
              }}
            >
              SMA NEGERI 1 BANTUL
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div
            style={{
              display: "flex",
              fontSize: "58px",
              fontWeight: 900,
              color: "#ECE8E1",
              letterSpacing: "2px",
            }}
          >
            MUBES SABA EXPLOIT 2026
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "22px",
              fontWeight: 800,
              color: "#FF4655",
              letterSpacing: "4px",
            }}
          >
            ONE VISION, TIMELESS MEMORIES
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #2A3B4C",
            paddingTop: "20px",
            color: "#00E5FF",
            fontSize: "18px",
            fontWeight: 700,
            fontFamily: "monospace",
          }}
        >
          <span>Selasa, 29 Desember 2026 • 09.00 WIB</span>
          <span>SMA Negeri 1 Bantul (Ruang Yudistira)</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

export default async function TicketOpenGraphImage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalizedCode = decodeURIComponent(code).trim().toUpperCase();
  const logoDataUri = getSabaLogoDataUri();

  if (!normalizedCode) {
    return renderFallbackCard(logoDataUri);
  }

  let participant = null;
  let settings = null;

  try {
    [participant, settings] = await Promise.all([
      prisma.participant.findUnique({
        where: { ticketCode: normalizedCode },
      }),
      prisma.eventSettings.findUnique({
        where: { id: "default" },
      }),
    ]);
  } catch {
    return renderFallbackCard(logoDataUri);
  }

  if (!participant) {
    return renderFallbackCard(logoDataUri);
  }

  const entryFeeLabel =
    settings?.entryFeeLabel ?? EVENT_DEFAULTS.entryFeeLabel;
  const entryFeeAmount =
    settings?.entryFeeAmount ?? EVENT_DEFAULTS.entryFeeAmount;

  const isCheckedIn = participant.isCheckedIn;
  const statusLabel = isCheckedIn ? "TERVERIFIKASI HADIR" : "READY FOR CHECK-IN";
  const statusColor = isCheckedIn ? "#10B981" : "#00E5FF";
  const statusBg = isCheckedIn
    ? "rgba(16, 185, 129, 0.14)"
    : "rgba(0, 229, 255, 0.12)";
  const statusBorder = isCheckedIn
    ? "rgba(16, 185, 129, 0.55)"
    : "rgba(0, 229, 255, 0.55)";

  // Sesuaikan ukuran font nama agar nama panjang tetap muat rapi di satu atau dua baris
  const nameFontSize =
    participant.fullName.length > 26
      ? "34px"
      : participant.fullName.length > 18
        ? "40px"
        : "46px";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          backgroundColor: "#0F1923",
          backgroundImage:
            "linear-gradient(to right, rgba(236, 232, 225, 0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(236, 232, 225, 0.035) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          padding: "36px",
          fontFamily: "sans-serif",
          boxSizing: "border-box",
          position: "relative",
        }}
      >
        {/* Frame Boarding Pass Utama */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            backgroundColor: "#0A1118",
            border: "2px solid #2A3B4C",
            position: "relative",
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          {/* Garis Aksen Ganda Atas */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "8px",
              display: "flex",
            }}
          >
            <div
              style={{
                width: "700px",
                height: "8px",
                backgroundColor: "#FF4655",
              }}
            />
            <div
              style={{
                width: "428px",
                height: "8px",
                backgroundColor: "#00E5FF",
              }}
            />
          </div>

          {/* ── PANEL KIRI: IDENTITAS TIKET & JADWAL ── */}
          <div
            style={{
              width: "430px",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              backgroundColor: "#111A24",
              borderRight: "2px dashed #2A3B4C",
              padding: "44px 36px 36px 36px",
              boxSizing: "border-box",
            }}
          >
            {/* Logo + Label Official E-Ticket */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
              }}
            >
              {logoDataUri ? (
                <img
                  src={logoDataUri}
                  alt="Logo Saba ExploIT"
                  width={56}
                  height={56}
                  style={{ display: "flex", objectFit: "contain" }}
                />
              ) : (
                <div
                  style={{
                    display: "flex",
                    width: "56px",
                    height: "56px",
                    backgroundColor: "#FF4655",
                    color: "#FFFFFF",
                    fontSize: "22px",
                    fontWeight: 900,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  SE
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: "13px",
                    fontWeight: 900,
                    color: "#FF4655",
                    letterSpacing: "3px",
                    fontFamily: "monospace",
                  }}
                >
                  OFFICIAL E-TICKET
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: "20px",
                    fontWeight: 900,
                    color: "#ECE8E1",
                    letterSpacing: "1px",
                  }}
                >
                  MUBES 2026
                </div>
              </div>
            </div>

            {/* Kode Tiket Monospace Besar */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                backgroundColor: "#0A1118",
                border: "1px solid #243545",
                borderLeft: "4px solid #00E5FF",
                padding: "22px 24px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: "12px",
                  fontWeight: 800,
                  color: "#8B97A4",
                  letterSpacing: "3px",
                  fontFamily: "monospace",
                }}
              >
                TICKET CODE
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: "38px",
                  fontWeight: 900,
                  color: "#00E5FF",
                  fontFamily: "monospace",
                  letterSpacing: "2px",
                }}
              >
                {participant.ticketCode}
              </div>
            </div>

            {/* Jadwal & Lokasi */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                borderTop: "1px solid #243545",
                paddingTop: "20px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: "12px",
                  fontWeight: 800,
                  color: "#FF4655",
                  letterSpacing: "2px",
                  fontFamily: "monospace",
                }}
              >
                JADWAL & LOKASI
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: "18px",
                  fontWeight: 800,
                  color: "#ECE8E1",
                }}
              >
                29 Des 2026 • Ruang Yudistira
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#8B97A4",
                }}
              >
                09.00 WIB • SMA Negeri 1 Bantul
              </div>
            </div>
          </div>

          {/* ── PANEL KANAN: KARTU IDENTITAS PESERTA ── */}
          <div
            style={{
              flex: 1,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "44px 44px 36px 44px",
              boxSizing: "border-box",
            }}
          >
            {/* Header Kanan: Pass Holder Tag & Badge HTM */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <div
                  style={{
                    width: "10px",
                    height: "10px",
                    backgroundColor: "#FF4655",
                    display: "flex",
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    fontSize: "14px",
                    fontWeight: 800,
                    color: "#8B97A4",
                    letterSpacing: "3px",
                    fontFamily: "monospace",
                  }}
                >
                  OFFICIAL PASS HOLDER
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  padding: "8px 16px",
                  backgroundColor: "rgba(0, 229, 255, 0.1)",
                  border: "1px solid rgba(0, 229, 255, 0.45)",
                  color: "#00E5FF",
                  fontSize: "14px",
                  fontWeight: 900,
                  fontFamily: "monospace",
                  letterSpacing: "1px",
                }}
              >
                {entryFeeLabel.toUpperCase()} • {entryFeeAmount}
              </div>
            </div>

            {/* Nameplate Terang #ECE8E1 + Metadata Bar Gelap */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                width: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  width: "100%",
                  backgroundColor: "#ECE8E1",
                  padding: "24px 28px",
                  color: "#0F1923",
                  fontSize: nameFontSize,
                  fontWeight: 900,
                  textTransform: "uppercase",
                  letterSpacing: "2px",
                  lineHeight: 1.15,
                  boxSizing: "border-box",
                }}
              >
                {participant.fullName.toUpperCase()}
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  backgroundColor: "#14202C",
                  borderTop: "3px solid #FF4655",
                  borderBottom: "1px solid #2A3B4C",
                  padding: "16px 28px",
                  boxSizing: "border-box",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    fontSize: "20px",
                    fontWeight: 800,
                    fontFamily: "monospace",
                    color: "#ECE8E1",
                  }}
                >
                  <span style={{ color: "#FF4655" }}>
                    {participant.generation.toUpperCase()}
                  </span>
                  <span style={{ color: "#5C6977" }}>•</span>
                  <span>{participant.division.toUpperCase()}</span>
                </div>

                {participant.isOnTheSpot && (
                  <div
                    style={{
                      display: "flex",
                      padding: "4px 12px",
                      backgroundColor: "#F59E0B",
                      color: "#0F1923",
                      fontSize: "12px",
                      fontWeight: 900,
                      fontFamily: "monospace",
                    }}
                  >
                    OTS
                  </div>
                )}
              </div>
            </div>

            {/* Footer Kanan: Status Check-In & Branding */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "12px 22px",
                  backgroundColor: statusBg,
                  border: `1px solid ${statusBorder}`,
                  color: statusColor,
                  fontSize: "16px",
                  fontWeight: 900,
                  fontFamily: "monospace",
                  letterSpacing: "2px",
                }}
              >
                {statusLabel}
              </div>

              <div
                style={{
                  display: "flex",
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#5C6977",
                  fontFamily: "monospace",
                  letterSpacing: "2px",
                }}
              >
                PROTOCOL: VALORANT
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
