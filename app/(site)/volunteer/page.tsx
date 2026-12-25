import type { Metadata } from "next";
import { getSite } from "@/lib/site";
import PageHero from "@/components/PageHero";
import SubmitForm from "@/components/SubmitForm";
import { Hand } from "@/components/Icons";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSite();
  return { title: t("স্বেচ্ছাসেবক হোন", "Become a volunteer") };
}

export default async function VolunteerPage() {
  const { t } = await getSite();
  return (
    <main>
      <PageHero icon={<Hand size={22} />} title={t("স্বেচ্ছাসেবক হোন", "Become a volunteer")} sub={t("প্রচারণায় পাশে থাকতে আপনার নাম আর নম্বর দিন, আমরা যোগাযোগ করব", "Give your name and number to join the campaign and we will contact you")} />
      <section className="search-section">
        <div className="panel search-panel">
          <SubmitForm
            table="volunteers"
            submitLabel={t("নাম জমা দিন", "Submit")}
            successText={t("আপনার নাম জমা হয়েছে। শীঘ্রই আমাদের টিম আপনার সাথে যোগাযোগ করবে।", "Your name has been submitted. Our team will contact you soon.")}
            fields={[
              { key: "name", label: t("আপনার নাম", "Your name"), required: true, max: 80 },
              { key: "phone", label: t("মোবাইল নম্বর", "Mobile number"), type: "tel", placeholder: "01XXXXXXXXX", required: true, max: 20 },
              { key: "area", label: t("এলাকা / বাড়ি", "Area / house"), placeholder: t("যেমন: বাড়ির নাম, গ্রাম", "e.g. house name, village"), max: 120 },
              { key: "note", label: t("কীভাবে সাহায্য করতে চান (ঐচ্ছিক)", "How you would like to help (optional)"), type: "textarea", max: 500 },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
