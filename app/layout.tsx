import type { Metadata, Viewport } from "next";
import { Noto_Sans_Bengali } from "next/font/google";
import { getSettings } from "@/lib/settings";
import "./globals.css";

// Noto Sans Bengali: সরকারি/প্রচলিত বাংলা অক্ষর ও অংকের মতো (১ স্পষ্ট বোঝা যায়)
const font = Noto_Sans_Bengali({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700", "800"], display: "swap", variable: "--font-body" });
const display = Noto_Sans_Bengali({ subsets: ["bengali", "latin"], weight: ["600", "700", "800"], display: "swap", variable: "--font-display" });

export async function generateMetadata(): Promise<Metadata> {
  const candidate = await getSettings();
  return {
    title: `${candidate.name} | ${candidate.marka} মার্কা | ${candidate.ward}`,
    description: `${candidate.union}, ${candidate.ward} — ভোটার স্লিপ খুঁজুন ও ${candidate.marka} মার্কায় ভোট দিন।`,
    openGraph: {
      title: `${candidate.marka} মার্কায় ভোট দিন — ${candidate.name}`,
      description: "নাম বা জন্মতারিখ দিয়ে আপনার ভোটার স্লিপ খুঁজুন",
      images: [candidate.photo],
    },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#064e3b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body className={`${font.variable} ${display.variable}`}>{children}</body>
    </html>
  );
}
