import type { Metadata, Viewport } from "next";
import { Noto_Sans_Bengali } from "next/font/google";
import { getLang, getSite } from "@/lib/site";
import { voteAndName, voteLine, markaLabel } from "@/lib/marka";
import "./globals.css";

// Noto Sans Bengali: সরকারি/প্রচলিত বাংলা অক্ষর ও অংকের মতো (১ স্পষ্ট বোঝা যায়)
const font = Noto_Sans_Bengali({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700", "800"], display: "swap", variable: "--font-body" });
const display = Noto_Sans_Bengali({ subsets: ["bengali", "latin"], weight: ["600", "700", "800"], display: "swap", variable: "--font-display" });

export async function generateMetadata(): Promise<Metadata> {
  const { c, t } = await getSite();
  return {
    title: [c.name, markaLabel(t, c.marka, ""), c.ward].filter(Boolean).join(" | "),
    description: `${c.union}, ${c.ward} — ${t("ভোটার স্লিপ খুঁজুন।", "Find your voter slip.")} ${voteLine(t, c.marka, c.name)}${t("।", ".")}`,
    openGraph: {
      title: voteAndName(t, c.marka, c.name),
      description: t("নাম বা জন্মতারিখ দিয়ে আপনার ভোটার স্লিপ খুঁজুন", "Find your voter slip by name or date of birth"),
      images: [c.photo],
    },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#064e3b" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={await getLang()}>
      <body className={`${font.variable} ${display.variable}`}>{children}</body>
    </html>
  );
}
