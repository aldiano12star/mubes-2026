import { ImageResponse } from "next/og";
import fs from "fs/promises";
import path from "path";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { EVENT_DEFAULTS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  // 1. Next.js 16: Await async params
  const { code } = await params;
  const normalizedCode = decodeURIComponent(code).trim().toUpperCase();

  if (!normalizedCode) {
    return new Response("Invalid ticket code", { status: 400 });
  }

  // 2. Kueri data peserta dan pengaturan acara dari Neon PostgreSQL
  const [participant, settings] = await Promise.all([
    prisma.participant.findUnique({
      where: { ticketCode: normalizedCode },
    }),
    prisma.eventSettings.findUnique({
      where: { id: "default" },
    }),
  ]);

  if (!participant) {
    return new Response("Ticket not found", { status: 404 });
  }

  const eventSubtitle =
    settings?.eventSubtitle ?? EVENT_DEFAULTS.eventSubtitle;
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

  // 3. Generate QR Code kontras tinggi (hanya berisi kode tiket pendek agar modul besar & cepat di-scan)
  let qrDataUrl = "";
  try {
    qrDataUrl = await QRCode.toDataURL(participant.ticketCode, {
      width: 280,
      margin: 1,
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "M",
    });
  } catch (err) {
    console.error("[Ticket Image API] Gagal membuat QR Code:", err);
    return new Response("Failed to generate QR Code", { status: 500 });
  }

  // 4. Muat aset gambar secara aman via fs/promises (Logo Saba ExploIT & Map Splash)
  let logoDataUrl: string | null = null;
  try {
    const logoPath = path.join(
      process.cwd(),
      "public",
      "images",
      "logo-saba-exploit.png"
    );
    const logoBuffer = await fs.readFile(logoPath);
    logoDataUrl = `data:image/png;base64,${logoBuffer.toString("base64")}`;
  } catch {
    logoDataUrl = null;
  }

  let mapDataUrl: string | null = null;
  try {
    const mapPath = path.join(
      process.cwd(),
      "public",
      "images",
      "valorant",
      "map-ascent-splash.png"
    );
    const mapBuffer = await fs.readFile(mapPath);
    mapDataUrl = `data:image/png;base64,${mapBuffer.toString("base64")}`;
  } catch {
    mapDataUrl = null;
  }

  // 5. Konfigurasi headers respon
  const url = new URL(request.url);
  const isDownload = url.searchParams.get("download") === "1";

  const headers = new Headers();
  headers.set("Cache-Control", "no-store, max-age=0");
  if (isDownload) {
    headers.set(
      "Content-Disposition",
      `attachment; filename="E-Ticket-${participant.ticketCode}.png"`
    );
  }

  // 6. Render tata letak kartu taktis 900 × 1500 px (VALORANT Tactical Boarding Pass Universal)
  return new ImageResponse(
    (
      <div
        style={{
          width: "900px",
          height: "1500px",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#0F1923",
          padding: "32px",
          fontFamily: "sans-serif",
          boxSizing: "border-box",
        }}
      >
        {/* Frame Kartu Utama Taktis */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#0A1118",
            border: "2px solid #243545",
            borderRadius: "16px",
            position: "relative",
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          {/* Garis Aksen Ganda Atas: Merah & Cyan Neon */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "8px",
              display: "flex",
              zIndex: 30,
            }}
          >
            <div
              style={{
                width: "520px",
                height: "8px",
                backgroundColor: "#FF4655",
              }}
            />
            <div
              style={{
                width: "316px",
                height: "8px",
                backgroundColor: "#00E5FF",
              }}
            />
          </div>

          {/* ── 1. TOP HEADER: LOGO (KIRI) • EVENT PROTOCOL (TENGAH) • RADIANT PASS (KANAN) ── */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              backgroundColor: "#111A24",
              borderBottom: "1px solid #243545",
              padding: "24px 32px 20px 32px",
              marginTop: "8px",
              zIndex: 20,
            }}
          >
            {/* Kiri: Logo & Identitas Mubes */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
              }}
            >
              {logoDataUrl ? (
                <img
                  src={logoDataUrl}
                  alt="Logo Saba ExploIT"
                  width={52}
                  height={52}
                  style={{
                    display: "flex",
                    objectFit: "contain",
                  }}
                />
              ) : (
                <div
                  style={{
                    display: "flex",
                    width: "52px",
                    height: "52px",
                    backgroundColor: "#FF4655",
                    color: "#FFFFFF",
                    fontWeight: "bold",
                    fontSize: "22px",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "6px",
                  }}
                >
                  SE
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: "22px",
                    fontWeight: 900,
                    color: "#ECE8E1",
                    letterSpacing: "2px",
                  }}
                >
                  MUBES 2026
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: "11px",
                    color: "#FF4655",
                    fontWeight: "bold",
                    letterSpacing: "1.5px",
                    marginTop: "2px",
                  }}
                >
                  {eventSubtitle.toUpperCase()}
                </div>
              </div>
            </div>

            {/* Tengah: Badge EVENT PROTOCOL // SABA EXPLOIT */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "8px 14px",
                backgroundColor: "#0F1923",
                border: "1px solid #2A3B4C",
                color: "#ECE8E1",
                fontFamily: "monospace",
                fontWeight: 800,
                fontSize: "11px",
                letterSpacing: "1.5px",
              }}
            >
              EVENT PROTOCOL // SABA EXPLOIT
            </div>

            {/* Kanan: Badge HTM */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "8px 16px",
                border: "1px solid rgba(0, 229, 255, 0.5)",
                backgroundColor: "rgba(0, 229, 255, 0.12)",
                color: "#00E5FF",
                fontFamily: "monospace",
                fontWeight: 900,
                fontSize: "13px",
                letterSpacing: "1px",
              }}
            >
              {entryFeeLabel.toUpperCase()} • {entryFeeAmount.toUpperCase()}
            </div>
          </div>

          {/* ── 2. META SUB-HEADER ── */}
          <div
            style={{
              position: "relative",
              width: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              overflow: "hidden",
              backgroundColor: "#0D1620",
              borderBottom: "1px solid #243545",
              padding: "20px 32px",
              gap: "8px",
            }}
          >
            {mapDataUrl && (
              <img
                src={mapDataUrl}
                alt="Tactical Map Background"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: 0.12,
                }}
              />
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                width: "100%",
                zIndex: 10,
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: "15px",
                  fontWeight: 900,
                  fontFamily: "monospace",
                  color: "#ECE8E1",
                  letterSpacing: "2px",
                }}
              >
                OFFICIAL EVENT ACCESS PASS // BOARDING PASS
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: "12px",
                  fontWeight: 800,
                  fontFamily: "monospace",
                  color: "#00E5FF",
                  letterSpacing: "1.5px",
                }}
              >
                LEVEL: 2026 • ACCESS: UNRESTRICTED
              </div>
            </div>

            <div
              style={{
                display: "flex",
                fontSize: "13px",
                fontWeight: 700,
                fontFamily: "monospace",
                color: "#8B97A4",
                letterSpacing: "1.5px",
                zIndex: 10,
              }}
            >
              [SABA EXPLOIT • SMA NEGERI 1 BANTUL • GEN 1 - GEN 21]
            </div>
          </div>

          {/* ── 3. NAMEPLATE PLAYER & STATUS BAR ── */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              padding: "24px 32px 12px 32px",
              gap: "16px",
              zIndex: 20,
              boxSizing: "border-box",
            }}
          >
            {/* Kotak Gelap dengan Bracket Bersudut Taktis */}
            <div
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                backgroundColor: "#111A24",
                border: "1px solid #243545",
                padding: "16px",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "14px",
                  height: "14px",
                  borderTop: "3px solid #FF4655",
                  borderLeft: "3px solid #FF4655",
                  display: "flex",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  width: "14px",
                  height: "14px",
                  borderTop: "3px solid #00E5FF",
                  borderRight: "3px solid #00E5FF",
                  display: "flex",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  width: "14px",
                  height: "14px",
                  borderBottom: "3px solid #00E5FF",
                  borderLeft: "3px solid #00E5FF",
                  display: "flex",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  right: 0,
                  width: "14px",
                  height: "14px",
                  borderBottom: "3px solid #FF4655",
                  borderRight: "3px solid #FF4655",
                  display: "flex",
                }}
              />

              {/* Pelat Krem #ECE8E1 dengan Teks Hitam Tebal #0F1923 */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  width: "100%",
                  backgroundColor: "#ECE8E1",
                  padding: "20px 24px",
                  color: "#0F1923",
                  fontSize: participant.fullName.length > 22 ? "34px" : "42px",
                  fontWeight: 900,
                  textTransform: "uppercase",
                  letterSpacing: "2px",
                  boxSizing: "border-box",
                }}
              >
                {participant.fullName.toUpperCase()}
              </div>

              {/* Bar Bawah: Pita Merah #FF4655 */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  width: "100%",
                  backgroundColor: "#FF4655",
                  padding: "12px 22px",
                  boxSizing: "border-box",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    fontSize: "18px",
                    fontFamily: "monospace",
                    color: "#FFFFFF",
                    fontWeight: 900,
                    letterSpacing: "1px",
                  }}
                >
                  <span>
                    {participant.generation.toUpperCase()} • {participant.division.toUpperCase()}
                  </span>
                  {participant.isOnTheSpot && (
                    <span
                      style={{
                        padding: "2px 8px",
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
                    fontSize: "13px",
                    fontFamily: "monospace",
                    color: "#FFFFFF",
                    fontWeight: 800,
                    letterSpacing: "1.5px",
                  }}
                >
                  DEPT: TECH / REG: ACTIVE
                </div>
              </div>
            </div>

            {/* Status Bar Bercahaya dengan Ikon Checklist */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "10px",
                width: "100%",
                padding: "14px 24px",
                backgroundColor: participant.isCheckedIn
                  ? "rgba(16, 185, 129, 0.16)"
                  : "rgba(0, 229, 255, 0.14)",
                border: participant.isCheckedIn
                  ? "2px solid #10B981"
                  : "2px solid #00E5FF",
                color: participant.isCheckedIn ? "#34D399" : "#00E5FF",
                fontSize: "17px",
                fontWeight: 900,
                letterSpacing: "2px",
                fontFamily: "monospace",
                boxSizing: "border-box",
              }}
            >
              <span>✓</span>
              <span>
                {participant.isCheckedIn
                  ? "[ STATUS: VERIFIED • CHECKED IN ]"
                  : "[ STATUS: READY FOR CHECK-IN ]"}
              </span>
            </div>
          </div>

          {/* ── 4. TEAR PERFORATION ── */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              gap: "10px",
            }}
          >
            <div
              style={{
                position: "relative",
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: "-16px",
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  backgroundColor: "#0F1923",
                  borderRight: "2px solid #243545",
                }}
              />
              <div
                style={{
                  width: "100%",
                  borderTop: "2px dashed #2A3B4C",
                  margin: "0 28px",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  right: "-16px",
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  backgroundColor: "#0F1923",
                  borderLeft: "2px solid #243545",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0 32px",
                fontFamily: "monospace",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "1.5px",
              }}
            >
              <span style={{ color: "#8B97A4" }}>
                TICKET STUB // TEAR ALONG PERFORATION
              </span>
              <span style={{ color: "#00E5FF" }}>
                TICKET ID: {participant.ticketCode}
              </span>
            </div>
          </div>

          {/* ── 5. QR VERIFICATION DOCK DENGAN CROSSHAIR BRACKET & PANAH TAKTIS ── */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px 32px",
            }}
          >
            <div
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#0F1923",
                border: "1px solid #243545",
                padding: "20px 32px 24px 32px",
              }}
            >
              {/* Crosshair Bracket 4 Penjuru */}
              <div
                style={{
                  position: "absolute",
                  top: "8px",
                  left: "8px",
                  width: "16px",
                  height: "16px",
                  borderTop: "3px solid #00E5FF",
                  borderLeft: "3px solid #00E5FF",
                  display: "flex",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: "8px",
                  right: "8px",
                  width: "16px",
                  height: "16px",
                  borderTop: "3px solid #FF4655",
                  borderRight: "3px solid #FF4655",
                  display: "flex",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: "8px",
                  left: "8px",
                  width: "16px",
                  height: "16px",
                  borderBottom: "3px solid #FF4655",
                  borderLeft: "3px solid #FF4655",
                  display: "flex",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: "8px",
                  right: "8px",
                  width: "16px",
                  height: "16px",
                  borderBottom: "3px solid #00E5FF",
                  borderRight: "3px solid #00E5FF",
                  display: "flex",
                }}
              />

              {/* Pola Panah Taktis */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  width: "340px",
                  marginBottom: "14px",
                  fontFamily: "monospace",
                  fontSize: "12px",
                  fontWeight: 900,
                  letterSpacing: "3px",
                }}
              >
                <span style={{ color: "#FF4655" }}>&lt;&lt;&lt;</span>
                <span style={{ color: "#00E5FF" }}>VERIFICATION DOCK</span>
                <span style={{ color: "#FF4655" }}>&gt;&gt;&gt;</span>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#FFFFFF",
                  borderRadius: "16px",
                  padding: "22px 28px",
                  border: "3px solid #ECE8E1",
                }}
              >
                <img
                  src={qrDataUrl}
                  alt={`QR Code ${participant.ticketCode}`}
                  width={260}
                  height={260}
                  style={{
                    display: "flex",
                  }}
                />

                <div
                  style={{
                    display: "flex",
                    fontSize: "38px",
                    fontWeight: 900,
                    fontFamily: "monospace",
                    color: "#0F1923",
                    letterSpacing: "4px",
                    marginTop: "8px",
                  }}
                >
                  {participant.ticketCode}
                </div>

                <div
                  style={{
                    display: "flex",
                    fontSize: "12px",
                    fontWeight: "bold",
                    color: "#3F3F46",
                    letterSpacing: "1.5px",
                    marginTop: "4px",
                  }}
                >
                  TUNJUKKAN PADA MEJA REGISTRASI RUANG YUDISTIRA
                </div>

                <div
                  style={{
                    display: "flex",
                    fontSize: "12px",
                    fontFamily: "monospace",
                    fontWeight: 900,
                    color: "#FF4655",
                    letterSpacing: "2px",
                    marginTop: "6px",
                  }}
                >
                  [ SCAN TO VERIFY ENTRY ]
                </div>
              </div>
            </div>
          </div>

          {/* ── 6. FOOTER TICKET (2 KOLOM + BARIS PENUTUP) ── */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#111A24",
              borderTop: "1px solid #243545",
              padding: "20px 32px",
              gap: "14px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "24px",
                width: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  gap: "4px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: "11px",
                    fontFamily: "monospace",
                    fontWeight: 800,
                    color: "#FF4655",
                    letterSpacing: "1.5px",
                  }}
                >
                  WAKTU PELAKSANAAN
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: "14px",
                    fontFamily: "monospace",
                    fontWeight: "bold",
                    color: "#ECE8E1",
                  }}
                >
                  {eventDateDisplay.toUpperCase()} • {eventTimeDisplay.toUpperCase()}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1.3,
                  alignItems: "flex-end",
                  gap: "4px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: "11px",
                    fontFamily: "monospace",
                    fontWeight: 800,
                    color: "#00E5FF",
                    letterSpacing: "1.5px",
                  }}
                >
                  LOKASI ACARA
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: "13px",
                    fontFamily: "monospace",
                    fontWeight: "bold",
                    color: "#ECE8E1",
                    textAlign: "right",
                  }}
                >
                  SMA NEGERI 1 BANTUL • RUANG YUDISTIRA (LANTAI 2) • JL. KHA WAKHID HASYIM 99, BANTUL
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderTop: "1px solid #243545",
                paddingTop: "12px",
                fontFamily: "monospace",
                fontSize: "11px",
              }}
            >
              <span style={{ color: "#8B97A4", fontWeight: 700 }}>
                SABA EXPLOIT ALUMNI &amp; ACTIVE MEMBERS CONVENTION
              </span>
              <span style={{ color: "#00E5FF", fontWeight: 900, letterSpacing: "1.5px" }}>
                TACTICAL ACCESS PASS v2026
              </span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 900,
      height: 1500,
      headers,
    }
  );
}
