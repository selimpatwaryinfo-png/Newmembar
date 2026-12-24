import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import SubmitForm from "@/components/SubmitForm";
import { Hand } from "@/components/Icons";

export const metadata: Metadata = { title: "স্বেচ্ছাসেবক হোন" };

export default function VolunteerPage() {
  return (
    <main>
      <PageHero icon={<Hand size={22} />} title="স্বেচ্ছাসেবক হোন" sub="প্রচারণায় পাশে থাকতে আপনার নাম আর নম্বর দিন, আমরা যোগাযোগ করব" />
      <section className="search-section">
        <div className="panel search-panel">
          <SubmitForm
            table="volunteers"
            submitLabel="নাম জমা দিন"
            successText="আপনার নাম জমা হয়েছে। শীঘ্রই আমাদের টিম আপনার সাথে যোগাযোগ করবে।"
            fields={[
              { key: "name", label: "আপনার নাম", required: true, max: 80 },
              { key: "phone", label: "মোবাইল নম্বর", type: "tel", placeholder: "01XXXXXXXXX", required: true, max: 20 },
              { key: "area", label: "এলাকা / বাড়ি", placeholder: "যেমন: বাড়ির নাম, গ্রাম", max: 120 },
              { key: "note", label: "কীভাবে সাহায্য করতে চান (ঐচ্ছিক)", type: "textarea", max: 500 },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
