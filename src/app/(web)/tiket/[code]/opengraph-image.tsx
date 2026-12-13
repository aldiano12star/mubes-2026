import { ImageResponse } from "next/og";
import sharp from "sharp";
import { prisma } from "@/lib/prisma";
import { EVENT_DEFAULTS } from "@/lib/constants";
import {
  getOgFonts,
  getSabaLogoDataUri,
  type OgFontEntry,
} from "@/lib/og";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const alt = "E-Ticket Resmi Mubes Saba ExploIT 2026";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

async function toOptimizedPngResponse(imageResponse: ImageResponse) {
  const rawBuffer = Buffer.from(await imageResponse.arrayBuffer());
  const optimizedBuffer = await sharp(rawBuffer)
    .png({ palette: true, quality: 82, compressionLevel: 9 })
    .toBuffer();

  return new Response(new Uint8Array(optimizedBuffer), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control":
        "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
    },
  });
}

async function renderFallbackCard(
  logoDataUri: string | null,
  fonts: OgFontEntry[]
) {
  const imageResponse = new ImageResponse(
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
          fontFamily: "ChakraPetch, sans-serif",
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
                fontWeight: 800,
                fontFamily: "BigShouldersDisplay, sans-serif",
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
                fontSize: "24px",
                fontWeight: 700,
                color: "#ECE8E1",
                letterSpacing: "3px",
                whiteSpace: "nowrap",
              }}
            >
              MUBES 2026 • SABA EXPLOIT
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "14px",
                fontWeight: 700,
                color: "#00E5FF",
                letterSpacing: "2px",
                whiteSpace: "nowrap",
              }}
            >
              SMA NEGERI 1 BANTUL (RUANG PRINGGODANI)
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div
            style={{
              display: "flex",
              fontSize: "72px",
              fontWeight: 800,
              fontFamily: "BigShouldersDisplay, sans-serif",
              color: "#ECE8E1",
              letterSpacing: "2px",
              whiteSpace: "nowrap",
            }}
          >
            E-TICKET RESMI PESERTA
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 20px",
              backgroundColor: "#FF4655",
              color: "#FFFFFF",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "4px",
              alignSelf: "flex-start",
              whiteSpace: "nowrap",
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
            fontSize: "16px",
            fontWeight: 700,
            fontFamily: "JetBrainsMono, monospace",
          }}
        >
          <span style={{ whiteSpace: "nowrap" }}>Senin, 28 Desember 2026 • 09.00 WIB</span>
          <span style={{ whiteSpace: "nowrap" }}>SMA Negeri 1 Bantul (Ruang Pringgodani)</span>
        </div>
      </div>
    ),
    { ...size, fonts }
  );

  return toOptimizedPngResponse(imageResponse);
}

export default async function TicketOpenGraphImage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalizedCode = decodeURIComponent(code).trim().toUpperCase();

  const logoDataUri = getSabaLogoDataUri();
  const fonts = getOgFonts();

  const [participant, settings] = await Promise.all([
    normalizedCode
      ? prisma.participant.findUnique({
          where: { ticketCode: normalizedCode },
        })
      : null,
    prisma.eventSettings.findUnique({
      where: { id: "default" },
    }),
  ]);

  if (!participant) {
    return renderFallbackCard(logoDataUri, fonts);
  }

  const eventDateDisplay =
    settings?.eventDateDisplay ?? EVENT_DEFAULTS.eventDateDisplay;
  const eventTimeDisplay =
    settings?.eventTimeDisplay ?? EVENT_DEFAULTS.eventTimeDisplay;
  const eventLocation =
    settings?.eventLocation ?? EVENT_DEFAULTS.eventLocation;
  const entryFeeLabel =
    settings?.entryFeeLabel ?? EVENT_DEFAULTS.entryFeeLabel;
  const entryFeeAmount =
    settings?.entryFeeAmount ?? EVENT_DEFAULTS.entryFeeAmount;

  const isCheckedIn = participant.isCheckedIn;
  const statusLabel = isCheckedIn
    ? "✓ TERVERIFIKASI HADIR"
    : "✓ READY FOR CHECK-IN";
  const statusColor = isCheckedIn ? "#10B981" : "#00E5FF";
  const statusBg = isCheckedIn
    ? "rgba(16, 185, 129, 0.14)"
    : "rgba(0, 229, 255, 0.12)";
  const statusBorder = isCheckedIn ? "#10B981" : "#00E5FF";

  const fullNameUpper = participant.fullName.toUpperCase();
  const nameFontSize =
    fullNameUpper.length > 26
      ? "40px"
      : fullNameUpper.length > 22
      ? "46px"
      : "56px";

  const barcodeBars = [4, 2, 6, 3, 2, 5, 2, 4, 6, 2, 3, 5, 2, 4, 3];

  const imageResponse = new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          backgroundColor: "#0F1923",
          backgroundImage:
            "linear-gradient(to right, rgba(236, 232, 225, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(236, 232, 225, 0.03) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          padding: "36px",
          position: "relative",
          fontFamily: "ChakraPetch, sans-serif",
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
          <div style={{ width: "456px", height: "8px", backgroundColor: "#FF4655" }} />
          <div style={{ width: "744px", height: "8px", backgroundColor: "#00E5FF" }} />
        </div>

        {/* Kartu Boarding Pass 2 Kolom Bersih (38% Kiri / 62% Kanan) */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "row",
            border: "2px solid #2A3B4C",
            backgroundColor: "#14202C",
            boxSizing: "border-box",
          }}
        >
          {/* ── KOLOM KIRI (38%): STUB TIKET ── */}
          <div
            style={{
              width: "38%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "30px 28px",
              backgroundColor: "#0F1923",
              borderRight: "2px dashed #2A3B4C",
              boxSizing: "border-box",
            }}
          >
            {/* Header Stub: Logo + MUBES 2026 */}
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              {logoDataUri ? (
                <img
                  src={logoDataUri}
                  alt="Logo Saba ExploIT"
                  width={48}
                  height={48}
                  style={{ display: "flex", objectFit: "contain" }}
                />
              ) : (
                <div
                  style={{
                    display: "flex",
                    width: "48px",
                    height: "48px",
                    backgroundColor: "#FF4655",
                    color: "#FFFFFF",
                    fontSize: "22px",
                    fontWeight: 800,
                    fontFamily: "BigShouldersDisplay, sans-serif",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  SE
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                <div
                  style={{
                    display: "flex",
                    fontSize: "28px",
                    fontWeight: 800,
                    fontFamily: "BigShouldersDisplay, sans-serif",
                    color: "#FFFFFF",
                    letterSpacing: "2px",
                    lineHeight: 1,
                    whiteSpace: "nowrap",
                  }}
                >
                  MUBES 2026
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: "12px",
                    fontWeight: 700,
                    color: "#FF4655",
                    letterSpacing: "2px",
                    whiteSpace: "nowrap",
                  }}
                >
                  SABA EXPLOIT
                </div>
              </div>
            </div>

            {/* Tengah Stub: Kotak Ticket ID Berbingkai Sudut Cyan */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "24px 16px",
                backgroundColor: "#14202C",
                border: "2px solid #00E5FF",
                position: "relative",
                gap: "8px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#8B97A4",
                  letterSpacing: "3px",
                  whiteSpace: "nowrap",
                }}
              >
                TICKET ID
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: "34px",
                  fontWeight: 700,
                  fontFamily: "JetBrainsMono, monospace",
                  color: "#00E5FF",
                  letterSpacing: "2px",
                  whiteSpace: "nowrap",
                }}
              >
                {participant.ticketCode}
              </div>
            </div>

            {/* Bawah Stub: Jadwal & Lokasi */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                borderTop: "1px solid #2A3B4C",
                paddingTop: "16px",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                <div
                  style={{
                    display: "flex",
                    fontSize: "15px",
                    fontWeight: 700,
                    color: "#ECE8E1",
                    whiteSpace: "nowrap",
                  }}
                >
                  {eventDateDisplay}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: "13px",
                    fontWeight: 700,
                    fontFamily: "JetBrainsMono, monospace",
                    color: "#8B97A4",
                    whiteSpace: "nowrap",
                  }}
                >
                  {eventTimeDisplay}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "#00E5FF",
                  lineHeight: 1.3,
                }}
              >
                {eventLocation}
              </div>
            </div>
          </div>

          {/* ── KOLOM KANAN (62%): BOARDING PASS UTAMA ── */}
          <div
            style={{
              width: "62%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "30px 36px",
              backgroundColor: "#14202C",
              boxSizing: "border-box",
            }}
          >
            {/* Baris Atas: Label Event + Badge Radiant Pass */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "#8B97A4",
                  letterSpacing: "2.5px",
                  whiteSpace: "nowrap",
                }}
              >
                OFFICIAL EVENT ACCESS PASS
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "8px 16px",
                  backgroundColor: "rgba(0, 229, 255, 0.1)",
                  border: "1px solid #00E5FF",
                  color: "#00E5FF",
                  fontSize: "13px",
                  fontWeight: 700,
                  letterSpacing: "1.5px",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {entryFeeLabel.toUpperCase()} • {entryFeeAmount.toUpperCase()}
              </div>
            </div>

            {/* Tengah: Nameplate Krem + Bar Merah Identitas */}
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
                  flexDirection: "column",
                  justifyContent: "center",
                  backgroundColor: "#ECE8E1",
                  padding: "24px 28px",
                  gap: "6px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: "12px",
                    fontWeight: 700,
                    color: "#5C6977",
                    letterSpacing: "3px",
                    whiteSpace: "nowrap",
                  }}
                >
                  NAMA PESERTA / AGENT
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: nameFontSize,
                    fontWeight: 800,
                    fontFamily: "BigShouldersDisplay, sans-serif",
                    color: "#0F1923",
                    lineHeight: 1.05,
                    letterSpacing: "1px",
                  }}
                >
                  {fullNameUpper}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  backgroundColor: "#FF4655",
                  padding: "12px 28px",
                  color: "#FFFFFF",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: "16px",
                    fontWeight: 700,
                    letterSpacing: "2px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {participant.generation.toUpperCase()} • {participant.division.toUpperCase()}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: "14px",
                    fontWeight: 700,
                    fontFamily: "JetBrainsMono, monospace",
                    letterSpacing: "1.5px",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  ACCESS: ACTIVE
                </div>
              </div>
            </div>

            {/* Baris Bawah: Status Check-in 1 Baris + Ornamen Barcode Pojok Kanan */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderTop: "1px solid #2A3B4C",
                paddingTop: "20px",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "12px 20px",
                  backgroundColor: statusBg,
                  border: `1px solid ${statusBorder}`,
                  color: statusColor,
                  fontSize: "15px",
                  fontWeight: 700,
                  fontFamily: "JetBrainsMono, monospace",
                  letterSpacing: "1.5px",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {statusLabel}
              </div>

              {/* Ornamen Garis Vertikal Barcode Putih-Abu */}
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: "4px",
                  height: "38px",
                  flexShrink: 0,
                }}
              >
                {barcodeBars.map((w, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      width: `${w}px`,
                      height: idx % 3 === 0 ? "38px" : "28px",
                      backgroundColor: idx % 2 === 0 ? "#ECE8E1" : "#5C6977",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts,
    }
  );

  return toOptimizedPngResponse(imageResponse);
}
