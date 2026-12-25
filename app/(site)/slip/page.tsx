import type { Metadata } from "next";
import { getSite } from "@/lib/site";
import { markaLabel } from "@/lib/marka";
import VoterSearch from "@/components/VoterSearch";
import { Card, Clock } from "@/components/Icons";
import PageHero from "@/components/PageHero";

export async function generateMetadata(): Promise<Metadata> {
  const { c, t } = await getSite();
  return { title: `${t("ভোটার স্লিপ খুঁজুন", "Find voter slip")} | ${c.name}${c.marka ? ` | ${markaLabel(t, c.marka, "")}` : ""}` };
}

export default async function SlipPage() {
  const { raw: c, t } = await getSite(); // স্লিপ সবসময় বাংলায় ছাপা হয়
  return (
    <>
      <main>
        <PageHero icon={<Card size={22} />} title={t("ভোটার স্লিপ খুঁজুন", "Find voter slip")} sub={t("নাম ও জন্মতারিখ দিয়ে আপনার সিরিয়াল নম্বর জেনে নিন", "Find your serial number by name and date of birth")} />
        <section className="search-section">
          <div className="panel search-panel">
            {c.slipEnabled ? <VoterSearch s={c} /> : (
              <div className="slip-off">
                <span className="slip-off-ic"><Clock size={30} /></span>
                <b>{t("ভোটার স্লিপ সেবা এখন বন্ধ আছে", "The voter slip service is closed for now")}</b>
                <p>{t("শীঘ্রই আবার চালু হবে। একটু পরে আবার দেখুন।", "It will be back soon. Please check again later.")}</p>
                <a href="/" className="btn-primary">{t("হোমপেজে যান", "Go to the home page")}</a>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
