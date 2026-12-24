import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { getManifesto } from "@/lib/manifesto";
import { toBn } from "@/lib/bn";
import { Bunting } from "@/components/Campaign";
import ShareSite from "@/components/ShareSite";
import { Baby, Book, Check, Hand, Heart, Leaf, Quote, Road, Scale, Shield, Star, Users } from "@/components/Icons";

export const revalidate = 30;
export async function generateMetadata(): Promise<Metadata> {
  const c = await getSettings();
  return { title: `নির্বাচনী অঙ্গীকারনামা | ${c.name}`, description: getManifesto(c).tagline };
}

const ICONS: Record<string, React.ReactNode> = {
  handshake: <Hand size={22} />, road: <Road size={22} />, book: <Book size={22} />, shield: <Shield size={22} />, heart: <Heart size={22} />,
  hands: <Users size={22} />, users: <Star size={22} />, leaf: <Leaf size={22} />, child: <Baby size={22} />, scale: <Scale size={22} />,
};

export default async function ManifestoPage() {
  const c = await getSettings();
  const m = getManifesto(c);
  const total = m.sections.reduce((a, s) => a + s.items.length, 0);
  let n = 0;
  return (
    <main>
      <section className="mf-hero">
        <Bunting />
        <span className="eyebrow"><span className="dot" /> {c.ward} · {c.marka} মার্কা</span>
        <h1>{m.title}</h1>
        <p className="mf-tag">“{m.tagline}”</p>
        <div className="mf-stats">
          <div><b>{toBn(m.sections.length)}</b><span>বিষয়</span></div>
          <div><b>{toBn(total)}</b><span>অঙ্গীকার</span></div>
          <div><b>১</b><span>লক্ষ্য: জনসেবা</span></div>
        </div>
      </section>

      <nav className="mf-chips" aria-label="বিষয়সমূহ">
        {m.sections.map((s, i) => (
          <a key={s.title} href={`#mf-${i + 1}`}>{toBn(i + 1)}. {s.title}</a>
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
          const start = n;
          n += s.items.length;
          return (
            <details key={s.title} id={`mf-${i + 1}`} className="mf-sec" open={i === 0}>
              <summary>
                <span className="mf-ic">{ICONS[s.icon]}</span>
                <span className="mf-sec-t">
                  <small>বিষয় {toBn(i + 1)}</small>
                  <b>{s.title}</b>
                </span>
                <span className="mf-count">{toBn(s.items.length)}টি</span>
              </summary>
              <ol className="mf-items">
                {s.items.map((it, j) => (
                  <li key={j}><span className="mf-num">{toBn(start + j + 1)}</span><p>{it}</p></li>
                ))}
              </ol>
              {s.special && (
                <div className="mf-special">
                  <Star size={18} />
                  <div><small>বিশেষ অঙ্গীকার</small><b>{s.special}</b></div>
                </div>
              )}
            </details>
          );
        })}
      </section>

      {(m.personal.length > 0 || m.vows.length > 0) && <section className="section">
        <div className="section-head"><span className="kicker">ব্যক্তিগত</span><h2>আমার ব্যক্তিগত অঙ্গীকার</h2></div>
        {m.personal.length > 0 && <div className="prose">{m.personal.map((p, i) => <p key={i}>{p}</p>)}</div>}
        {m.vows.length > 0 && <div className="mf-vows">
          <b>আমি কথা দিতে চাই—</b>
          <ul>
            {m.vows.map((v) => <li key={v}><span><Check size={16} /></span>{v}</li>)}
          </ul>
        </div>}
      </section>}

      <section className="section">
        <div className="mf-closing">
          <Quote size={34} className="mf-quote" />
          <span className="kicker light">শেষ কথা</span>
          {m.closing.map((l) => <p key={l} className="mf-line">{l}</p>)}
          {m.closingNote && <p className="mf-note">{m.closingNote}</p>}
          {m.motto && <div className="mf-motto">{m.motto}</div>}
          <div className="mf-sign">
            <img src={c.photo} alt="" />
            <div><b>{c.name}</b><small>{c.ward}ের মেম্বার পদপ্রার্থী · {c.marka} মার্কা</small></div>
          </div>
          <ShareSite text={`${c.name}-এর নির্বাচনী অঙ্গীকারনামা পড়ুন:`} className="btn-light" label="অঙ্গীকারনামা শেয়ার করুন" />
        </div>
      </section>
    </main>
  );
}
