import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import VoterSearch from "@/components/VoterSearch";
import { Card, Clock } from "@/components/Icons";
import PageHero from "@/components/PageHero";

export const revalidate = 30;

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSettings();
  return { title: `ভোটার স্লিপ খুঁজুন | ${c.name} | ${c.marka} মার্কা` };
}

export default async function SlipPage() {
  const c = await getSettings();
  return (
    <>
      <main>
        <PageHero icon={<Card size={22} />} title="ভোটার স্লিপ খুঁজুন" sub="নাম ও জন্মতারিখ দিয়ে আপনার সিরিয়াল নম্বর জেনে নিন" />
        <section className="search-section">
          <div className="panel search-panel">
            {c.slipEnabled ? <VoterSearch s={c} /> : (
              <div className="slip-off">
                <span className="slip-off-ic"><Clock size={30} /></span>
                <b>ভোটার স্লিপ সেবা এখন বন্ধ আছে</b>
                <p>শীঘ্রই আবার চালু হবে। একটু পরে আবার দেখুন।</p>
                <a href="/" className="btn-primary">হোমপেজে যান</a>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
