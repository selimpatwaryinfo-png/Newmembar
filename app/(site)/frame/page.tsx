import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import PageHero from "@/components/PageHero";
import FrameMaker from "@/components/FrameMaker";
import { Camera } from "@/components/Icons";

export const revalidate = 30;
export async function generateMetadata(): Promise<Metadata> {
  const c = await getSettings();
  return { title: `প্রোফাইল ফ্রেম | ${c.name}` };
}

export default async function FramePage() {
  const c = await getSettings();
  return (
    <main>
      <PageHero icon={<Camera size={22} />} title="প্রোফাইল ফ্রেম" sub={`নিজের ছবিতে "আমি ${c.name}কে সমর্থন করি" ফ্রেম বসিয়ে ফেসবুকে প্রোফাইল ছবি দিন`} />
      <section className="search-section">
        <div className="panel search-panel">
          <FrameMaker marka={c.marka} markaImage={c.markaImage} name={c.name} ward={c.ward} union={c.union} candidatePhoto={c.photo} electionDate={c.electionDate} pollingCenter={c.pollingCenter} />
        </div>
      </section>
    </main>
  );
}
