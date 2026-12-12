import fs from "fs";
import path from "path";

/**
 * Membaca logo resmi Saba ExploIT dari direktori public/images secara sinkron
 * sebagai base64 data URI agar selalu ter-render di ImageResponse (next/og)
 * tanpa bergantung pada fetch jaringan saat build maupun runtime.
 */
export function getSabaLogoDataUri(): string | null {
  try {
    const logoPath = path.join(
      process.cwd(),
      "public",
      "images",
      "logo-saba-exploit.png"
    );
    const buffer = fs.readFileSync(logoPath);
    return `data:image/png;base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}
