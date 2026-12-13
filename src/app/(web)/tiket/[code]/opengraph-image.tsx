import { ImageResponse } from "next/og";
import sharp from "sharp";
import { prisma } from "@/lib/prisma";
import { EVENT_DEFAULTS } from "@/lib/constants";
import { getSabaLogoDataUri, getSchoolPhotoDataUri } from "@/lib/og";

export const dynamic = "force-dynamic";

export const alt = "E-Ticket Resmi Mubes Saba ExploIT 2026";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

function renderFallbackCard(logoDataUri: string | null) {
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
              SABA EXPLOIT • SMA NEGERI 1 BANTUL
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
          <span>Senin, 28 Desember 2026 • 09.00 WIB</span>
          <span>SMA Negeri 1 Bantul (Ruang Pringgodani)</span>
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
  const schoolPhotoDataUri = getSchoolPhotoDataUri();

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
  const statusLabel = isCheckedIn
    ? "[ STATUS: VERIFIED • CHECKED IN ]"
    : "[ STATUS: READY FOR CHECK-IN ]";
  const statusColor = isCheckedIn ? "#34D399" : "#00E5FF";
  const statusBg = isCheckedIn
    ? "rgba(16, 185, 129, 0.16)"
    : "rgba(0, 229, 255, 0.14)";
  const statusBorder = isCheckedIn ? "#10B981" : "#00E5FF";

  // Sesuaikan ukuran font nama agar nama panjang tetap muat rapi di satu atau dua baris
  const nameFontSize =
    participant.fullName.length > 26
      ? "34px"
      : participant.fullName.length > 18
        ? "40px"
        : "46px";

  const imageResponse = new ImageResponse(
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
          {/* Siluet Halus Foto Udara Sekolah */}
          {schoolPhotoDataUri && (
            <img
              src={schoolPhotoDataUri}
              alt=""
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "1128px",
                height: "558px",
                objectFit: "cover",
                opacity: 0.14,
              }}
            />
          )}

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
                    fontSize: "12px",
                    fontWeight: 900,
                    color: "#FF4655",
                    letterSpacing: "2px",
                    fontFamily: "monospace",
                  }}
                >
                  EVENT MUBES // SABA EXPLOIT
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
                {/* Grafik Garis Barcode Dekoratif */}
                <div
                  style={{
                    display: "flex",
                    width: "100%",
                    height: "18px",
                    marginTop: "6px",
                    backgroundImage:
                      "repeating-linear-gradient(90deg, #ECE8E1 0 2px, transparent 2px 5px, #ECE8E1 5px 7px, transparent 7px 11px, #ECE8E1 11px 14px, transparent 14px 17px)",
                  }}
                />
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
                  letterSpacing: "2px",
                  fontFamily: "monospace",
                }}
              >
                TICKET ID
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
                {/* Grafik Garis Barcode Dekoratif */}
                <div
                  style={{
                    display: "flex",
                    width: "100%",
                    height: "18px",
                    marginTop: "6px",
                    backgroundImage:
                      "repeating-linear-gradient(90deg, #ECE8E1 0 2px, transparent 2px 5px, #ECE8E1 5px 7px, transparent 7px 11px, #ECE8E1 11px 14px, transparent 14px 17px)",
                  }}
                />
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
                28 Des 2026 • Ruang Pringgodani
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
                {/* Grafik Garis Barcode Dekoratif */}
                <div
                  style={{
                    display: "flex",
                    width: "100%",
                    height: "18px",
                    marginTop: "6px",
                    backgroundImage:
                      "repeating-linear-gradient(90deg, #ECE8E1 0 2px, transparent 2px 5px, #ECE8E1 5px 7px, transparent 7px 11px, #ECE8E1 11px 14px, transparent 14px 17px)",
                  }}
                />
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
                    fontSize: "12px",
                    fontWeight: 800,
                    color: "#ECE8E1",
                    letterSpacing: "2px",
                    fontFamily: "monospace",
                  }}
                >
                  BOARDING PASS // LEVEL 2026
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
                {entryFeeLabel.toUpperCase()} • {entryFeeAmount.toUpperCase()}
                {/* Grafik Garis Barcode Dekoratif */}
                <div
                  style={{
                    display: "flex",
                    width: "100%",
                    height: "18px",
                    marginTop: "6px",
                    backgroundImage:
                      "repeating-linear-gradient(90deg, #ECE8E1 0 2px, transparent 2px 5px, #ECE8E1 5px 7px, transparent 7px 11px, #ECE8E1 11px 14px, transparent 14px 17px)",
                  }}
                />
              </div>
            </div>

            {/* Nameplate Terang #ECE8E1 + Pita Merah #FF4655 */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                width: "100%",
                padding: "12px",
                backgroundColor: "#111A24",
                border: "1px solid #243545",
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  width: "100%",
                  backgroundColor: "#ECE8E1",
                  padding: "22px 26px",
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
                  backgroundColor: "#FF4655",
                  padding: "14px 26px",
                  boxSizing: "border-box",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    fontSize: "19px",
                    fontWeight: 900,
                    fontFamily: "monospace",
                    color: "#FFFFFF",
                  }}
                >
                  <span>
                    {participant.generation.toUpperCase()} • {participant.division.toUpperCase()}
                  </span>
                  {participant.isOnTheSpot && (
                    <span
                      style={{
                        padding: "3px 10px",
                        backgroundColor: "#0F1923",
                        color: "#F59E0B",
                        fontSize: "12px",
                        fontWeight: 900,
                      }}
                    >
                      OTS
                    </span>
                  )}
                </div>

                <div
                  style={{
                    display: "flex",
                    fontSize: "12px",
                    fontWeight: 800,
                    fontFamily: "monospace",
                    color: "#FFFFFF",
                    letterSpacing: "1.5px",
                  }}
                >
                  SABA EXPLOIT • REG: ACTIVE
                </div>
                {/* Grafik Garis Barcode Dekoratif */}
                <div
                  style={{
                    display: "flex",
                    width: "100%",
                    height: "18px",
                    marginTop: "6px",
                    backgroundImage:
                      "repeating-linear-gradient(90deg, #ECE8E1 0 2px, transparent 2px 5px, #ECE8E1 5px 7px, transparent 7px 11px, #ECE8E1 11px 14px, transparent 14px 17px)",
                  }}
                />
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
                  padding: "12px 20px",
                  backgroundColor: statusBg,
                  border: `1px solid ${statusBorder}`,
                  color: statusColor,
                  fontSize: "15px",
                  fontWeight: 900,
                  fontFamily: "monospace",
                  letterSpacing: "1.5px",
                }}
              >
                ✓ {statusLabel}
              </div>

              <div
                style={{
                  display: "flex",
                  fontSize: "12px",
                  fontWeight: 800,
                  color: "#8B97A4",
                  fontFamily: "monospace",
                  letterSpacing: "1.5px",
                }}
              >
                TACTICAL ACCESS PASS v2026
                {/* Grafik Garis Barcode Dekoratif */}
                <div
                  style={{
                    display: "flex",
                    width: "100%",
                    height: "18px",
                    marginTop: "6px",
                    backgroundImage:
                      "repeating-linear-gradient(90deg, #ECE8E1 0 2px, transparent 2px 5px, #ECE8E1 5px 7px, transparent 7px 11px, #ECE8E1 11px 14px, transparent 14px 17px)",
                  }}
                />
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

  const rawBuffer = Buffer.from(await imageResponse.arrayBuffer());
  const optimizedBuffer = await sharp(rawBuffer)
    .png({ palette: true, quality: 82, compressionLevel: 9 })
    .toBuffer();

  return new Response(new Uint8Array(optimizedBuffer), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
