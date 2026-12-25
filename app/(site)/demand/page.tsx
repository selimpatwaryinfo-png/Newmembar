import type { Metadata } from "next";
import { getSite } from "@/lib/site";
import PageHero from "@/components/PageHero";
import SubmitForm from "@/components/SubmitForm";
import { Megaphone } from "@/components/Icons";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSite();
  return { title: t("সমস্যা/দাবি জানান", "Report a problem") };
}

export default async function DemandPage() {
  const { t } = await getSite();
  return (
    <main>
      <PageHero icon={<Megaphone size={22} />} title={t("সমস্যা/দাবি জানান", "Report a problem")} sub={t("আপনার এলাকার রাস্তা, ড্রেন, ভাতা বা অন্য যেকোনো সমস্যার কথা লিখুন", "Write about roads, drains, allowances or any other problem in your area")} />
      <section className="search-section">
        <div className="panel search-panel">
          <SubmitForm
            table="requests"
            photos
            submitLabel={t("জমা দিন", "Submit")}
            successText={t("আপনার কথা আমাদের কাছে পৌঁছেছে। আমরা বিষয়টি গুরুত্ব দিয়ে দেখব।", "We have received your message and will take it seriously.")}
            fields={[
              { key: "name", label: t("আপনার নাম", "Your name"), required: true, max: 80 },
              { key: "phone", label: t("মোবাইল নম্বর (ঐচ্ছিক)", "Mobile number (optional)"), type: "tel", placeholder: "01XXXXXXXXX", max: 20 },
              { key: "area", label: t("এলাকা / বাড়ি", "Area / house"), max: 120 },
              { key: "message", label: t("সমস্যা বা দাবি", "Problem or demand"), type: "textarea", placeholder: t("বিস্তারিত লিখুন...", "Write the details..."), required: true, max: 1000 },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
