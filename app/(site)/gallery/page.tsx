import type { Metadata } from "next";
import { getSite } from "@/lib/site";
import PageHero from "@/components/PageHero";
import { Image as ImageIcon } from "@/components/Icons";

export async function generateMetadata(): Promise<Metadata> {
  const { c, t } = await getSite();
  return { title: `${t("ফটো গ্যালারি", "Photo gallery")} | ${c.name}` };
}

export default async function GalleryPage() {
  const { c, t } = await getSite();
  const items = c.gallery ?? [];
  return (
    <main>
      <PageHero icon={<ImageIcon size={22} />} title={t("ফটো গ্যালারি", "Photo gallery")} sub={t("উঠান বৈঠক, গণসংযোগ আর এলাকার কাজের ছবি", "Photos of courtyard meetings, outreach and local work")} />
      <section className="search-section">
        {items.length === 0 ? (
          <div className="panel empty-panel">{t("শীঘ্রই ছবি যোগ করা হবে।", "Photos will be added soon.")}</div>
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
