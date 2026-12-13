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
