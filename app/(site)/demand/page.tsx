import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import SubmitForm from "@/components/SubmitForm";
import { Megaphone } from "@/components/Icons";

export const metadata: Metadata = { title: "সমস্যা/দাবি জানান" };

export default function DemandPage() {
  return (
    <main>
      <PageHero icon={<Megaphone size={22} />} title="সমস্যা/দাবি জানান" sub="আপনার এলাকার রাস্তা, ড্রেন, ভাতা বা অন্য যেকোনো সমস্যার কথা লিখুন" />
      <section className="search-section">
        <div className="panel search-panel">
          <SubmitForm
            table="requests"
            photos
            submitLabel="জমা দিন"
            successText="আপনার কথা আমাদের কাছে পৌঁছেছে। আমরা বিষয়টি গুরুত্ব দিয়ে দেখব।"
            fields={[
              { key: "name", label: "আপনার নাম", required: true, max: 80 },
              { key: "phone", label: "মোবাইল নম্বর (ঐচ্ছিক)", type: "tel", placeholder: "01XXXXXXXXX", max: 20 },
              { key: "area", label: "এলাকা / বাড়ি", max: 120 },
              { key: "message", label: "সমস্যা বা দাবি", type: "textarea", placeholder: "বিস্তারিত লিখুন...", required: true, max: 1000 },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
