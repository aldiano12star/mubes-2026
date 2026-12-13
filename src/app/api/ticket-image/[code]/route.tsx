import { ImageResponse } from "next/og";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { EVENT_DEFAULTS } from "@/lib/constants";
import { getOgFonts, getSabaLogoDataUri } from "@/lib/og";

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

  // 4. Muat aset gambar & font lokal secara aman via helper
  const logoDataUrl = getSabaLogoDataUri();
  const fonts = getOgFonts();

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
          fontFamily: "ChakraPetch, sans-serif",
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
          {/* Garis Aksen Ganda Atas: Merah 50% & Cyan 50% */}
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
                width: "50%",
                height: "8px",
                backgroundColor: "#FF4655",
              }}
            />
            <div
              style={{
                width: "50%",
                height: "8px",
                backgroundColor: "#00E5FF",
              }}
            />
          </div>

          {/* ── 1. HEADER ATAS: LOGO (KIRI) • EVENT MUBES (TENGAH) • RADIANT PASS (KANAN) ── */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              backgroundColor: "#0B131C",
              borderBottom: "1px solid #243545",
              padding: "24px 32px 20px 32px",
              marginTop: "8px",
              zIndex: 20,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              {logoDataUrl ? (
                <img
                  src={logoDataUrl}
                  alt="Logo Saba ExploIT"
                  width={52}
                  height={52}
                  style={{ display: "flex", objectFit: "contain" }}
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
              <div style={{ display: "flex", flexDirection: "column" }}>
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
                    color: "#8B97A4",
                    fontWeight: "bold",
                    letterSpacing: "1.5px",
                    marginTop: "2px",
                  }}
                >
                  {eventSubtitle.toUpperCase()}
                </div>
              </div>
            </div>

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
              EVENT MUBES // SABA EXPLOIT
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "8px 16px",
                border: "1px solid rgba(0, 229, 255, 0.7)",
                backgroundColor: "rgba(0, 229, 255, 0.14)",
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

          {/* ── 2. SUB-HEADER & GARIS ARSIR DIAGONAL ── */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#0D1620",
              borderBottom: "1px solid #243545",
              padding: "18px 32px",
              gap: "6px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "21px",
                fontWeight: 900,
                color: "#ECE8E1",
                letterSpacing: "1.5px",
              }}
            >
              OFFICIAL EVENT ACCESS PASS // BOARDING PASS
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "13px",
                fontWeight: 700,
                fontFamily: "monospace",
                color: "#8B97A4",
                letterSpacing: "1.5px",
              }}
            >
              [SABA EXPLOIT • SMA NEGERI 1 BANTUL • GEN 1 - GEN 21]
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                width: "100%",
                marginTop: "4px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: "12px",
                  fontWeight: 800,
                  fontFamily: "monospace",
                  color: "#8B97A4",
                  letterSpacing: "1.5px",
                }}
              >
                LEVEL: 2026 • ACCESS: UNRESTRICTED
              </div>
              <div
                style={{
                  display: "flex",
                  width: "260px",
                  height: "10px",
                  backgroundImage:
                    "repeating-linear-gradient(-55deg, #2A3B4C, #2A3B4C 5px, transparent 5px, transparent 10px, #FF4655 10px, #FF4655 15px, transparent 15px, transparent 20px)",
                }}
              />
            </div>
          </div>

          {/* ── 3. NAMEPLATE PESERTA BERSUDUT POTONG & STATUS BAR ── */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              padding: "20px 32px 10px 32px",
              gap: "16px",
              zIndex: 20,
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                backgroundColor: "#111A24",
                border: "1px solid #2A3B4C",
                padding: "18px",
              }}
            >
              {/* 4 Crosshair (⊕) */}
              <div style={{ position: "absolute", top: "4px", left: "8px", fontSize: "14px", color: "#8B97A4", display: "flex" }}>⊕</div>
              <div style={{ position: "absolute", top: "4px", right: "8px", fontSize: "14px", color: "#8B97A4", display: "flex" }}>⊕</div>
              <div style={{ position: "absolute", bottom: "4px", left: "8px", fontSize: "14px", color: "#8B97A4", display: "flex" }}>⊕</div>
              <div style={{ position: "absolute", bottom: "4px", right: "8px", fontSize: "14px", color: "#8B97A4", display: "flex" }}>⊕</div>

              {/* Pelat Krem #ECE8E1 */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  width: "100%",
                  backgroundColor: "#ECE8E1",
                  padding: "22px 24px",
                  color: "#0F1923",
                  fontSize: participant.fullName.length > 22 ? "40px" : "48px",
                  fontWeight: 800,
                  fontFamily: "BigShouldersDisplay, sans-serif",
                  textTransform: "uppercase",
                  letterSpacing: "2px",
                  boxSizing: "border-box",
                }}
              >
                {participant.fullName.toUpperCase()}
              </div>

              {/* Bar Merah #FF4655 */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "12px",
                  width: "100%",
                  backgroundColor: "#FF4655",
                  padding: "11px 20px",
                  color: "#FFFFFF",
                  fontFamily: "monospace",
                  fontSize: "18px",
                  fontWeight: 900,
                  letterSpacing: "1.5px",
                  boxSizing: "border-box",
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

              {/* Sub-bar Gelap */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  width: "100%",
                  backgroundColor: "#0D1620",
                  borderTop: "1px solid #243545",
                  padding: "8px 20px",
                  color: "#8B97A4",
                  fontFamily: "monospace",
                  fontSize: "12px",
                  fontWeight: 700,
                  letterSpacing: "2px",
                  boxSizing: "border-box",
                }}
              >
                SABA EXPLOIT • REG: ACTIVE
              </div>
            </div>

            {/* Status Bar Cyan Bercahaya dengan Dot Matrix & Centang */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                width: "100%",
                padding: "12px 18px",
                backgroundColor: participant.isCheckedIn
                  ? "rgba(16, 185, 129, 0.16)"
                  : "rgba(0, 229, 255, 0.14)",
                border: participant.isCheckedIn
                  ? "2px solid #10B981"
                  : "2px solid #00E5FF",
                color: participant.isCheckedIn ? "#34D399" : "#00E5FF",
                fontSize: "16px",
                fontWeight: 900,
                letterSpacing: "2px",
                fontFamily: "monospace",
                boxSizing: "border-box",
              }}
            >
              <span style={{ opacity: 0.7, letterSpacing: "4px", fontSize: "12px" }}>
                •••••
              </span>
              <span>
                {participant.isCheckedIn
                  ? "[ STATUS: VERIFIED • CHECKED IN ]"
                  : "[ STATUS: READY FOR CHECK-IN ]"}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span style={{ opacity: 0.7, letterSpacing: "4px", fontSize: "12px" }}>
                  •••••
                </span>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    backgroundColor: participant.isCheckedIn ? "#34D399" : "#00E5FF",
                    color: "#0F1923",
                    fontSize: "16px",
                    fontWeight: 900,
                  }}
                >
                  ✓
                </div>
              </div>
            </div>
          </div>

          {/* ── 4. GARIS SOBEKAN & BARCODE VERTIKAL ── */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              gap: "8px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0 32px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  width: "160px",
                  height: "8px",
                  backgroundImage:
                    "repeating-linear-gradient(-55deg, #2A3B4C, #2A3B4C 4px, transparent 4px, transparent 8px)",
                }}
              />
              <span
                style={{
                  fontFamily: "monospace",
                  fontSize: "12px",
                  fontWeight: 800,
                  color: "#00E5FF",
                  letterSpacing: "1.5px",
                }}
              >
                TICKET ID: {participant.ticketCode}
              </span>
            </div>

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
                padding: "2px 32px 0 32px",
              }}
            >
              <span
                style={{
                  fontFamily: "monospace",
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#8B97A4",
                  letterSpacing: "1.5px",
                }}
              >
                TICKET STUB // TEAR ALONG PERFORATION
              </span>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                <div
                  style={{
                    display: "flex",
                    width: "140px",
                    height: "24px",
                    backgroundImage:
                      "repeating-linear-gradient(90deg, #ECE8E1 0 2px, transparent 2px 5px, #ECE8E1 5px 7px, transparent 7px 11px, #ECE8E1 11px 14px, transparent 14px 17px)",
                  }}
                />
                <span
                  style={{
                    fontFamily: "monospace",
                    fontSize: "10px",
                    color: "#8B97A4",
                    letterSpacing: "2px",
                    marginTop: "2px",
                  }}
                >
                  {participant.ticketCode}
                </span>
              </div>
            </div>
          </div>

          {/* ── 5. AREA QR CODE DENGAN PANAH TAKTIS (>>>>> & <<<<<) ── */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "10px 32px",
              gap: "10px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "28px",
              }}
            >
              <span
                style={{
                  fontFamily: "monospace",
                  fontSize: "18px",
                  fontWeight: 900,
                  color: "#FF4655",
                  letterSpacing: "4px",
                }}
              >
                &gt;&gt;&gt;&gt;&gt;
              </span>

              <div
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#0B131C",
                  border: "1px solid #243545",
                  padding: "18px",
                }}
              >
                <div style={{ position: "absolute", top: "4px", left: "4px", width: "16px", height: "16px", borderTop: "3px solid #FF4655", borderLeft: "3px solid #FF4655", display: "flex" }} />
                <div style={{ position: "absolute", top: "4px", right: "4px", width: "16px", height: "16px", borderTop: "3px solid #00E5FF", borderRight: "3px solid #00E5FF", display: "flex" }} />
                <div style={{ position: "absolute", bottom: "4px", left: "4px", width: "16px", height: "16px", borderBottom: "3px solid #FF4655", borderLeft: "3px solid #FF4655", display: "flex" }} />
                <div style={{ position: "absolute", bottom: "4px", right: "4px", width: "16px", height: "16px", borderBottom: "3px solid #00E5FF", borderRight: "3px solid #00E5FF", display: "flex" }} />

                <div
                  style={{
                    display: "flex",
                    backgroundColor: "#FFFFFF",
                    borderRadius: "14px",
                    padding: "18px",
                    border: "3px solid #ECE8E1",
                  }}
                >
                  <img
                    src={qrDataUrl}
                    alt={`QR Code ${participant.ticketCode}`}
                    width={250}
                    height={250}
                    style={{ display: "flex" }}
                  />
                </div>
              </div>

              <span
                style={{
                  fontFamily: "monospace",
                  fontSize: "18px",
                  fontWeight: 900,
                  color: "#00E5FF",
                  letterSpacing: "4px",
                }}
              >
                &lt;&lt;&lt;&lt;&lt;
              </span>
            </div>

            <div
              style={{
                display: "flex",
                fontSize: "40px",
                fontWeight: 900,
                fontFamily: "monospace",
                color: "#ECE8E1",
                letterSpacing: "4px",
              }}
            >
              {participant.ticketCode}
            </div>

            <div
              style={{
                display: "flex",
                fontSize: "13px",
                fontWeight: "bold",
                color: "#8B97A4",
                letterSpacing: "1.5px",
              }}
            >
              TUNJUKKAN PADA MEJA REGISTRASI RUANG PRINGGODANI
            </div>

            <div
              style={{
                display: "flex",
                fontSize: "12px",
                fontFamily: "monospace",
                fontWeight: 900,
                color: "#00E5FF",
                letterSpacing: "2px",
              }}
            >
              ⊕ [ SCAN TO VERIFY ENTRY ] ⊕
            </div>
          </div>

          {/* ── 6. FOOTER KARTU TIKET ── */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#0B131C",
              borderTop: "1px solid #243545",
              padding: "18px 32px",
              gap: "12px",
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
              <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: "4px" }}>
                <div style={{ display: "flex", fontSize: "15px", fontWeight: 900, color: "#ECE8E1" }}>
                  {eventDateDisplay.toUpperCase()}
                </div>
                <div style={{ display: "flex", fontSize: "12px", fontFamily: "monospace", color: "#8B97A4" }}>
                  {eventTimeDisplay.toUpperCase()}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", flex: 1.3, alignItems: "flex-end", gap: "4px" }}>
                <div style={{ display: "flex", fontSize: "15px", fontWeight: 900, color: "#ECE8E1" }}>
                  SMA NEGERI 1 BANTUL
                </div>
                <div style={{ display: "flex", fontSize: "11px", fontFamily: "monospace", color: "#8B97A4", textAlign: "right" }}>
                  RUANG PRINGGODANI • JL. KHA WAKHID HASYIM 99, BANTUL
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderTop: "1px solid #243545",
                paddingTop: "10px",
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

          {/* Garis Aksen Ganda Bawah */}
          <div style={{ display: "flex", width: "100%", height: "8px" }}>
            <div style={{ width: "50%", height: "8px", backgroundColor: "#FF4655" }} />
            <div style={{ width: "50%", height: "8px", backgroundColor: "#00E5FF" }} />
          </div>
        </div>
      </div>
    ),
    {
      width: 900,
      height: 1500,
      fonts,
      headers,
    }
  );
}
