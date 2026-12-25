import type { Metadata } from "next";
import { getSite } from "@/lib/site";
import PageHero from "@/components/PageHero";
import FrameMaker from "@/components/FrameMaker";
import { Camera } from "@/components/Icons";

export async function generateMetadata(): Promise<Metadata> {
  const { c, t } = await getSite();
  return { title: `${t("প্রোফাইল ফ্রেম", "Profile frame")} | ${c.name}` };
}

export default async function FramePage() {
  const { raw, c, t } = await getSite(); // ফ্রেমের ভেতরের লেখা সবসময় বাংলায়
  return (
    <main>
      <PageHero icon={<Camera size={22} />} title={t("প্রোফাইল ফ্রেম", "Profile frame")} sub={t(`নিজের ছবিতে "আমি ${c.name}কে সমর্থন করি" ফ্রেম বসিয়ে ফেসবুকে প্রোফাইল ছবি দিন`, `Put the "I support ${c.name}" frame on your photo and use it on Facebook`)} />
      <section className="search-section">
        <div className="panel search-panel">
          <FrameMaker marka={raw.marka} markaImage={raw.markaImage} name={raw.name} ward={raw.ward} union={raw.union} candidatePhoto={raw.photo} electionDate={raw.electionDate} pollingCenter={raw.pollingCenter} />
        </div>
      </section>
    </main>
  );
}
