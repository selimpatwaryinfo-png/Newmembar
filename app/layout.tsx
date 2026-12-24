import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Hind_Siliguri } from "next/font/google";
import { getSettings } from "@/lib/settings";
import "./globals.css";

// Hind Siliguri: পড়ার লেখা; Anek Bangla: পোস্টারের মতো শিরোনাম
const font = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-body" });
const display = Anek_Bangla({ subsets: ["bengali", "latin"], weight: ["600", "700", "800"], display: "swap", variable: "--font-display" });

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

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#5b0f2e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body className={`${font.variable} ${display.variable}`}>{children}</body>
    </html>
  );
}
