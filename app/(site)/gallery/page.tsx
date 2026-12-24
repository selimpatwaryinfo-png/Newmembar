import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import PageHero from "@/components/PageHero";
import { Image as ImageIcon } from "@/components/Icons";

export const revalidate = 30;
export async function generateMetadata(): Promise<Metadata> {
  const c = await getSettings();
  return { title: `ফটো গ্যালারি | ${c.name}` };
}

export default async function GalleryPage() {
  const c = await getSettings();
  const items = c.gallery ?? [];
  return (
    <main>
      <PageHero icon={<ImageIcon size={22} />} title="ফটো গ্যালারি" sub="উঠান বৈঠক, গণসংযোগ আর এলাকার কাজের ছবি" />
      <section className="search-section">
        {items.length === 0 ? (
          <div className="panel empty-panel">শীঘ্রই ছবি যোগ করা হবে।</div>
        ) : (
          <div className="gallery">
            {items.map((g, i) => (
              <a key={g.url + i} href={g.url} target="_blank" rel="noreferrer" className="g-item">
                <img src={g.url} alt={g.caption || ""} loading="lazy" />
                {g.caption && <span>{g.caption}</span>}
              </a>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
