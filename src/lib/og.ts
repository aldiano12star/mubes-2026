import fs from "fs";
import path from "path";

function readPublicImageAsDataUri(segments: string[], mime = "image/png"): string | null {
  try {
    const filePath = path.join(process.cwd(), "public", "images", ...segments);
    const buffer = fs.readFileSync(filePath);
    return `data:${mime};base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

/**
 * Membaca logo resmi Saba ExploIT dari direktori public/images secara sinkron
 * sebagai base64 data URI agar selalu ter-render di ImageResponse (next/og).
 */
export function getSabaLogoDataUri(): string | null {
  return readPublicImageAsDataUri(["logo-saba-exploit.png"]);
}

/**
 * Membaca foto udara SMA Negeri 1 Bantul untuk latar Open Graph banner.
 */
export function getSchoolPhotoDataUri(): string | null {
  return readPublicImageAsDataUri(["venue", "school-photo.jpg"], "image/jpeg");
}

export interface OgFontEntry {
  name: string;
  data: Buffer;
  style: "normal";
  weight: 700 | 800;
}

function readPublicFontBuffer(fileName: string): Buffer | null {
  try {
    const filePath = path.join(process.cwd(), "public", "fonts", fileName);
    return fs.readFileSync(filePath);
  } catch {
    return null;
  }
}

/**
 * Memuat font lokal (.ttf) untuk next/og ImageResponse tanpa ketergantungan jaringan runtime.
 */
export function getOgFonts(): OgFontEntry[] {
  const fonts: OgFontEntry[] = [];

  const displayData = readPublicFontBuffer("BigShouldersDisplay-Bold.ttf");
  if (displayData) {
    fonts.push(
      { name: "BigShouldersDisplay", data: displayData, style: "normal", weight: 700 },
      { name: "BigShouldersDisplay", data: displayData, style: "normal", weight: 800 }
    );
  }

  const tacticalData = readPublicFontBuffer("ChakraPetch-Bold.ttf");
  if (tacticalData) {
    fonts.push({
      name: "ChakraPetch",
      data: tacticalData,
      style: "normal",
      weight: 700,
    });
  }

  const monoData = readPublicFontBuffer("JetBrainsMono-Bold.ttf");
  if (monoData) {
    fonts.push({
      name: "JetBrainsMono",
      data: monoData,
      style: "normal",
      weight: 700,
    });
  }

  return fonts;
}
