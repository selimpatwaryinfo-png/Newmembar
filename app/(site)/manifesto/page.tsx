import type { Metadata } from "next";
import { getSite } from "@/lib/site";
import { markaLabel } from "@/lib/marka";
import { getManifesto } from "@/lib/manifesto";
import ShareSite from "@/components/ShareSite";
import { Baby, Book, Check, Hand, Heart, Leaf, Quote, Road, Scale, Shield, Star, Users } from "@/components/Icons";

export async function generateMetadata(): Promise<Metadata> {
  const { c, lang, t } = await getSite();
  return { title: `${t("নির্বাচনী অঙ্গীকারনামা", "Election pledge")} | ${c.name}`, description: getManifesto(c, lang).tagline };
}

const ICONS: Record<string, React.ReactNode> = {
  handshake: <Hand size={22} />, road: <Road size={22} />, book: <Book size={22} />, shield: <Shield size={22} />, heart: <Heart size={22} />,
  hands: <Users size={22} />, users: <Star size={22} />, leaf: <Leaf size={22} />, child: <Baby size={22} />, scale: <Scale size={22} />,
};

export default async function ManifestoPage() {
  const { c, lang, t, n } = await getSite();
  const m = getManifesto(c, lang);
  const total = m.sections.reduce((a, s) => a + s.items.length, 0);
  let count = 0;
  return (
    <main>
      <section className="mf-hero">
        <span className="eyebrow"><span className="dot" /> {[c.ward, markaLabel(t, c.marka, c.union)].join(" · ")}</span>
        <h1>{m.title}</h1>
        <p className="mf-tag">“{m.tagline}”</p>
        <div className="mf-stats">
          <div><b>{n(m.sections.length)}</b><span>{t("বিষয়", "Topics")}</span></div>
          <div><b>{n(total)}</b><span>{t("অঙ্গীকার", "Pledges")}</span></div>
          <div><b>{n(1)}</b><span>{t("লক্ষ্য: জনসেবা", "Goal: public service")}</span></div>
        </div>
      </section>

      <nav className="mf-chips" aria-label={t("বিষয়সমূহ", "Topics")}>
        {m.sections.map((s, i) => (
          <a key={s.title} href={`#mf-${i + 1}`}>{n(i + 1)}. {s.title}</a>
        ))}
      </nav>

      <section className="section">
        <div className="mf-intro">
          <div className="mf-intro-head">
            <img src={c.photo} alt="" />
            <div><b>{c.name}</b><small>{c.post}</small></div>
          </div>
          {m.intro.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </section>

      <section className="section mf-sections">
        {m.sections.map((s, i) => {
          const start = count;
          count += s.items.length;
          return (
            <details key={s.title} id={`mf-${i + 1}`} className="mf-sec" open={i === 0}>
              <summary>
                <span className="mf-ic">{ICONS[s.icon]}</span>
                <span className="mf-sec-t">
                  <small>{t("বিষয়", "Topic")} {n(i + 1)}</small>
                  <b>{s.title}</b>
                </span>
                <span className="mf-count">{t(`${n(s.items.length)}টি`, n(s.items.length))}</span>
              </summary>
              <ol className="mf-items">
                {s.items.map((it, j) => (
                  <li key={j}><span className="mf-num">{n(start + j + 1)}</span><p>{it}</p></li>
                ))}
              </ol>
              {s.special && (
                <div className="mf-special">
                  <Star size={18} />
                  <div><small>{t("বিশেষ অঙ্গীকার", "Special pledge")}</small><b>{s.special}</b></div>
                </div>
              )}
            </details>
          );
        })}
      </section>

      {(m.personal.length > 0 || m.vows.length > 0) && <section className="section">
        <div className="section-head"><span className="kicker">{t("ব্যক্তিগত", "Personal")}</span><h2>{t("আমার ব্যক্তিগত অঙ্গীকার", "My personal pledge")}</h2></div>
        {m.personal.length > 0 && <div className="prose">{m.personal.map((p, i) => <p key={i}>{p}</p>)}</div>}
        {m.vows.length > 0 && <div className="mf-vows">
          <b>{t("আমি কথা দিতে চাই—", "I give my word:")}</b>
          <ul>
            {m.vows.map((v) => <li key={v}><span><Check size={16} /></span>{v}</li>)}
          </ul>
        </div>}
      </section>}

      <section className="section">
        <div className="mf-closing">
          <Quote size={34} className="mf-quote" />
          <span className="kicker light">{t("শেষ কথা", "Closing words")}</span>
          {m.closing.map((l) => <p key={l} className="mf-line">{l}</p>)}
          {m.closingNote && <p className="mf-note">{m.closingNote}</p>}
          {m.motto && <div className="mf-motto">{m.motto}</div>}
          <div className="mf-sign">
            <img src={c.photo} alt="" />
            <div><b>{c.name}</b><small>{[t(`${c.ward}ের মেম্বার পদপ্রার্থী`, `Member candidate, ${c.ward}`), markaLabel(t, c.marka, "")].filter(Boolean).join(" · ")}</small></div>
          </div>
          <ShareSite text={t(`${c.name}-এর নির্বাচনী অঙ্গীকারনামা পড়ুন:`, `Read the election pledge of ${c.name}:`)} className="btn-light" label={t("অঙ্গীকারনামা শেয়ার করুন", "Share the pledge")} />
        </div>
      </section>
    </main>
  );
}
