import type { Metadata } from "next";
import { getLang, getSite } from "@/lib/site";
import { markaLabel } from "@/lib/marka";
import { guide } from "@/lib/guide";
import { guideEn } from "@/lib/guide.en";
import ShareSite from "@/components/ShareSite";
import { AlertTriangle, Calendar, Check, Heart, Megaphone, Quote, Scale, Share, Shield, Users } from "@/components/Icons";

export async function generateMetadata(): Promise<Metadata> {
  const g = (await getLang()) === "en" ? guideEn : guide;
  return { title: g.title, description: g.tagline };
}

const ICONS: Record<string, React.ReactNode> = {
  calendar: <Calendar size={22} />, users: <Users size={22} />, check: <Check size={22} />, shield: <Shield size={22} />,
  megaphone: <Megaphone size={22} />, heart: <Heart size={22} />, share: <Share size={22} />, scale: <Scale size={22} />,
};

export default async function GuidePage() {
  const { c, lang, t, n } = await getSite();
  const g = lang === "en" ? guideEn : guide;
  const total = g.sections.reduce((a, s) => a + s.items.length, 0);
  let count = 0;
  return (
    <main>
      <section className="mf-hero guide-hero">
        <span className="eyebrow"><span className="dot" /> {t("ভোটার সহায়িকা", "Voter guide")}</span>
        <h1>{g.title}</h1>
        <p className="mf-tag">{g.tagline}</p>
        <div className="mf-stats">
          <div><b>{n(g.sections.length)}</b><span>{t("ধাপ", "Steps")}</span></div>
          <div><b>{n(total)}</b><span>{t("নির্দেশনা", "Instructions")}</span></div>
          <div><b>{n(g.alerts.length)}</b><span>{t("সতর্কবার্তা", "Warnings")}</span></div>
        </div>
      </section>

      <nav className="mf-chips" aria-label={t("ধাপসমূহ", "Steps")}>
        {g.sections.map((s, i) => <a key={s.title} href={`#g-${i + 1}`}>{n(i + 1)}. {s.title}</a>)}
        <a href="#g-alert">{t("⚠ বিশেষ সতর্কবার্তা", "⚠ Special warnings")}</a>
      </nav>

      <section className="section">
        <div className="mf-intro"><p>{g.intro}</p></div>
      </section>

      <section className="section mf-sections">
        {g.sections.map((s, i) => {
          const start = count;
          count += s.items.length;
          return (
            <details key={s.title} id={`g-${i + 1}`} className="mf-sec" open={i === 0}>
              <summary>
                <span className="mf-ic">{ICONS[s.icon]}</span>
                <span className="mf-sec-t"><small>{t("ধাপ", "Step")} {n(i + 1)}</small><b>{s.title}</b></span>
                <span className="mf-count">{t(`${n(s.items.length)}টি`, n(s.items.length))}</span>
              </summary>
              <ol className="mf-items">
                {s.items.map((it, j) => <li key={j}><span className="mf-num">{n(start + j + 1)}</span><p>{it}</p></li>)}
              </ol>
            </details>
          );
        })}
      </section>

      <section className="section" id="g-alert">
        <div className="g-alert">
          <div className="g-alert-head"><AlertTriangle size={22} /><b>{t("ভোটারের জন্য বিশেষ সতর্কবার্তা", "Special warnings for voters")}</b></div>
          <ul>{g.alerts.map((a) => <li key={a}><span><Check size={14} /></span>{a}</li>)}</ul>
        </div>
      </section>

      <section className="section">
        <div className="section-head"><span className="kicker">{t("প্রত্যাশা", "Expectation")}</span><h2>{t("আমাদের প্রত্যাশা", "What we hope for")}</h2></div>
        <div className="prose"><p>{g.expectation}</p></div>
      </section>

      <section className="section">
        <div className="mf-closing">
          <Quote size={34} className="mf-quote" />
          <span className="kicker light">{t("সচেতন ভোটার হোন", "Be an aware voter")}</span>
          {g.closing.map((l) => <p key={l} className="mf-line">{l}</p>)}
          <div className="mf-motto">{g.source}</div>
          <ShareSite text={t("ভোটার সচেতনতা ও নির্বাচনী নির্দেশিকা পড়ুন ও শেয়ার করুন:", "Read and share the voter awareness and election guide:")} className="btn-light" label={t("নির্দেশিকা শেয়ার করুন", "Share the guide")} />
          {c.slipEnabled && <a href="/slip" className="btn-glass g-slip">{t("আপনার ভোটার স্লিপ ও সিরিয়াল দেখুন", "See your voter slip and serial")}</a>}
        </div>
      </section>
      <p className="footer">{[c.name, c.ward, markaLabel(t, c.marka, "")].filter(Boolean).join(" · ")}</p>
    </main>
  );
}
