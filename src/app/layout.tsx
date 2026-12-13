import type { Metadata, Viewport } from "next";
import {
  Big_Shoulders,
  Chakra_Petch,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ToastContainer } from "@/components/ui/Toast";
import "./globals.css";

const bigShouldersDisplay = Big_Shoulders({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  display: "swap",
  variable: "--font-display",
});

const chakraPetch = Chakra_Petch({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  variable: "--font-tactical",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-sans",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://mubes-2026.vercel.app"
  ),
  title: "Mubes Saba ExploIT 2026 — SMA Negeri 1 Bantul",
  description:
    "Undangan Resmi Musyawarah Besar Saba ExploIT SMA Negeri 1 Bantul • Senin, 28 Desember 2026 di Ruang Pringgodani. Konfirmasi kehadiranmu & dapatkan E-Ticket QR via WhatsApp!",
  openGraph: {
    title: "Mubes Saba ExploIT 2026 — One Vision, Timeless Memories",
    description:
      "Senin, 28 Desember 2026 • 09.00 WIB – Selesai • Ruang Pringgodani, SMA Negeri 1 Bantul. Konfirmasi kehadiranmu & dapatkan E-Ticket QR resmi!",
    type: "website",
    locale: "id_ID",
    siteName: "Mubes Saba ExploIT 2026",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mubes Saba ExploIT 2026 — One Vision, Timeless Memories",
    description:
      "Senin, 28 Desember 2026 • 09.00 WIB – Selesai • Ruang Pringgodani, SMA Negeri 1 Bantul. Konfirmasi kehadiranmu & dapatkan E-Ticket QR resmi!",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f1923",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`dark ${bigShouldersDisplay.variable} ${chakraPetch.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
    >
      <body className="min-h-screen font-sans bg-surface text-ink antialiased flex flex-col selection:bg-brand selection:text-white">
        <ThemeProvider>
          {children}
          <ToastContainer />
        </ThemeProvider>
      </body>
    </html>
  );
}
