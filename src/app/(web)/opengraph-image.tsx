import { ImageResponse } from "next/og";
import sharp from "sharp";
import { getOgFonts, getSabaLogoDataUri, getSchoolPhotoDataUri } from "@/lib/og";

export const runtime = "nodejs";
export const revalidate = 3600;
export const alt =
  "Musyawarah Besar Saba ExploIT 2026 — One Vision, Timeless Memories";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const logoDataUri = getSabaLogoDataUri();
  const schoolPhotoDataUri = getSchoolPhotoDataUri();
  const fonts = getOgFonts();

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
          padding: "44px 56px",
          position: "relative",
          fontFamily: "ChakraPetch, sans-serif",
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        {/* Background Foto Udara SMA Negeri 1 Bantul */}
        {schoolPhotoDataUri && (
          <img
            src={schoolPhotoDataUri}
            alt=""
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "1200px",
              height: "630px",
              objectFit: "cover",
            }}
          />
        )}

        {/* Lapisan Gradasi Gelap agar Gedung Sekolah Tetap Terlihat Jelas */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(15, 25, 35, 0.82)",
            display: "flex",
          }}
        />

        {/* Pendar Cahaya Merah (#FF4655) Sudut Kiri Atas */}
        <div
          style={{
            position: "absolute",
            top: "-140px",
            left: "-120px",
            width: "520px",
            height: "520px",
            backgroundImage:
              "radial-gradient(circle, rgba(255, 70, 85, 0.34) 0%, rgba(255, 70, 85, 0) 70%)",
            display: "flex",
          }}
        />

        {/* Pendar Cahaya Cyan (#00E5FF) Sudut Kanan Bawah */}
        <div
          style={{
            position: "absolute",
            bottom: "-160px",
            right: "-120px",
            width: "560px",
            height: "560px",
            backgroundImage:
              "radial-gradient(circle, rgba(0, 229, 255, 0.28) 0%, rgba(0, 229, 255, 0) 70%)",
            display: "flex",
          }}
        />

        {/* Garis Aksen Ganda Atas (Merah #FF4655 & Cyan #00E5FF) */}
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
              width: "780px",
              height: "8px",
              backgroundColor: "#FF4655",
            }}
          />
          <div
            style={{
              width: "420px",
              height: "8px",
              backgroundColor: "#00E5FF",
            }}
          />
        </div>

        {/* Corner Brackets Taktis */}
        <div
          style={{
            position: "absolute",
            top: "24px",
            left: "24px",
            width: "28px",
            height: "28px",
            borderTop: "3px solid #FF4655",
            borderLeft: "3px solid #FF4655",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "24px",
            right: "24px",
            width: "28px",
            height: "28px",
            borderTop: "3px solid #00E5FF",
            borderRight: "3px solid #00E5FF",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "24px",
            left: "24px",
            width: "28px",
            height: "28px",
            borderBottom: "3px solid #00E5FF",
            borderLeft: "3px solid #00E5FF",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "24px",
            right: "24px",
            width: "28px",
            height: "28px",
            borderBottom: "3px solid #FF4655",
            borderRight: "3px solid #FF4655",
            display: "flex",
          }}
        />

        {/* Header Bar: Logo Resmi + Badge Sekolah */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "18px",
            }}
          >
            {logoDataUri ? (
              <img
                src={logoDataUri}
                alt="Logo Saba ExploIT"
                width={64}
                height={64}
                style={{
                  display: "flex",
                  objectFit: "contain",
                }}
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
                  fontSize: "22px",
                  fontWeight: 900,
                  color: "#ECE8E1",
                  letterSpacing: "3px",
                }}
              >
                SABA EXPLOIT
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#00E5FF",
                  letterSpacing: "2px",
                  fontFamily: "monospace",
                }}
              >
                ORGANISASI TEKNOLOGI INFORMASI
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 20px",
              backgroundColor: "rgba(255, 70, 85, 0.16)",
              border: "1px solid #FF4655",
              color: "#ECE8E1",
              fontSize: "14px",
              fontWeight: 900,
              letterSpacing: "2px",
              fontFamily: "monospace",
            }}
          >
            SMA NEGERI 1 BANTUL • @SABAEXPLOIT
          </div>
        </div>

        {/* Center Hero Title & Subtitle */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            marginTop: "6px",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div
              style={{
                width: "36px",
                height: "3px",
                backgroundColor: "#00E5FF",
                display: "flex",
              }}
            />
            <div
              style={{
                display: "flex",
                fontSize: "20px",
                fontWeight: 700,
                color: "#00E5FF",
                letterSpacing: "6px",
                fontFamily: "ChakraPetch, sans-serif",
                whiteSpace: "nowrap",
              }}
            >
              MUSYAWARAH BESAR
            </div>
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "84px",
              fontWeight: 800,
              color: "#FFFFFF",
              lineHeight: 0.96,
              letterSpacing: "3px",
              fontFamily: "BigShouldersDisplay, sans-serif",
              whiteSpace: "nowrap",
            }}
          >
            SABA EXPLOIT 2026
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              marginTop: "4px",
            }}
          >
            <div
              style={{
                display: "flex",
                padding: "8px 18px",
                backgroundColor: "#FF4655",
                color: "#FFFFFF",
                fontSize: "18px",
                fontWeight: 700,
                letterSpacing: "4px",
                fontFamily: "ChakraPetch, sans-serif",
                whiteSpace: "nowrap",
              }}
            >
              ONE VISION, TIMELESS MEMORIES
            </div>
          </div>
        </div>

        {/* Bottom 3 Info Boxes */}
        <div
          style={{
            display: "flex",
            gap: "20px",
            width: "100%",
            position: "relative",
          }}
        >
          {/* Box 1: Tanggal */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              backgroundColor: "rgba(20, 32, 44, 0.92)",
              border: "1px solid #2A3B4C",
              borderTop: "3px solid #FF4655",
              padding: "18px 22px",
              gap: "6px",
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
              TANGGAL
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "18px",
                fontWeight: 700,
                color: "#ECE8E1",
              }}
            >
              Senin, 28 Desember 2026 • 09.00 WIB
            </div>
          </div>

          {/* Box 2: Lokasi */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              backgroundColor: "rgba(20, 32, 44, 0.92)",
              border: "1px solid #2A3B4C",
              borderTop: "3px solid #00E5FF",
              padding: "18px 22px",
              gap: "6px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "12px",
                fontWeight: 800,
                color: "#00E5FF",
                letterSpacing: "2px",
                fontFamily: "monospace",
              }}
            >
              LOKASI
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "18px",
                fontWeight: 700,
                color: "#ECE8E1",
              }}
            >
              SMA Negeri 1 Bantul (Ruang Pringgodani)
            </div>
          </div>

          {/* Box 3: HTM */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              backgroundColor: "rgba(20, 32, 44, 0.92)",
              border: "1px solid #2A3B4C",
              borderTop: "3px solid #ECE8E1",
              padding: "18px 22px",
              gap: "6px",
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
              HTM
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "18px",
                fontWeight: 800,
                color: "#00E5FF",
              }}
            >
              RADIANT PASS • Rp 20.000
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
