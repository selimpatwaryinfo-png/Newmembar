import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { guide as g } from "@/lib/guide";
import { toBn } from "@/lib/bn";
import { Bunting } from "@/components/Campaign";
import ShareSite from "@/components/ShareSite";
import { AlertTriangle, Calendar, Check, Heart, Megaphone, Quote, Scale, Share, Shield, Users } from "@/components/Icons";

export const revalidate = 30;
export const metadata: Metadata = { title: "ভোটার সচেতনতা ও নির্বাচনী নির্দেশিকা", description: g.tagline };

const ICONS: Record<string, React.ReactNode> = {
  calendar: <Calendar size={22} />, users: <Users size={22} />, check: <Check size={22} />, shield: <Shield size={22} />,
  megaphone: <Megaphone size={22} />, heart: <Heart size={22} />, share: <Share size={22} />, scale: <Scale size={22} />,
};

export default async function GuidePage() {
  const c = await getSettings();
  const total = g.sections.reduce((a, s) => a + s.items.length, 0);
  let n = 0;
  return (
    <main>
      <section className="mf-hero">
        <Bunting />
        <span className="eyebrow"><span className="dot" /> ভোটার সহায়িকা</span>
        <h1>{g.title}</h1>
        <p className="mf-tag">{g.tagline}</p>
        <div className="mf-stats">
          <div><b>{toBn(g.sections.length)}</b><span>ধাপ</span></div>
          <div><b>{toBn(total)}</b><span>নির্দেশনা</span></div>
          <div><b>{toBn(g.alerts.length)}</b><span>সতর্কবার্তা</span></div>
        </div>
      </section>

      <nav className="mf-chips" aria-label="ধাপসমূহ">
        {g.sections.map((s, i) => <a key={s.title} href={`#g-${i + 1}`}>{toBn(i + 1)}. {s.title}</a>)}
        <a href="#g-alert">⚠ বিশেষ সতর্কবার্তা</a>
      </nav>

      <section className="section">
        <div className="mf-intro"><p>{g.intro}</p></div>
      </section>

      <section className="section mf-sections">
        {g.sections.map((s, i) => {
          const start = n;
          n += s.items.length;
          return (
            <details key={s.title} id={`g-${i + 1}`} className="mf-sec" open={i === 0}>
              <summary>
                <span className="mf-ic">{ICONS[s.icon]}</span>
                <span className="mf-sec-t"><small>ধাপ {toBn(i + 1)}</small><b>{s.title}</b></span>
                <span className="mf-count">{toBn(s.items.length)}টি</span>
              </summary>
              <ol className="mf-items">
                {s.items.map((it, j) => <li key={j}><span className="mf-num">{toBn(start + j + 1)}</span><p>{it}</p></li>)}
              </ol>
            </details>
          );
        })}
      </section>

      <section className="section" id="g-alert">
        <div className="g-alert">
          <div className="g-alert-head"><AlertTriangle size={22} /><b>ভোটারের জন্য বিশেষ সতর্কবার্তা</b></div>
          <ul>{g.alerts.map((a) => <li key={a}><span><Check size={14} /></span>{a}</li>)}</ul>
        </div>
      </section>

      <section className="section">
        <div className="section-head"><span className="kicker">প্রত্যাশা</span><h2>আমাদের প্রত্যাশা</h2></div>
        <div className="prose"><p>{g.expectation}</p></div>
      </section>

      <section className="section">
        <div className="mf-closing">
          <Quote size={34} className="mf-quote" />
          <span className="kicker light">সচেতন ভোটার হোন</span>
          {g.closing.map((l) => <p key={l} className="mf-line">{l}</p>)}
          <div className="mf-motto">{g.source}</div>
          <ShareSite text="ভোটার সচেতনতা ও নির্বাচনী নির্দেশিকা পড়ুন ও শেয়ার করুন:" className="btn-light" label="নির্দেশিকা শেয়ার করুন" />
          {c.slipEnabled && <a href="/slip" className="btn-glass g-slip">আপনার ভোটার স্লিপ ও সিরিয়াল দেখুন</a>}
        </div>
      </section>
      <p className="footer">{c.name} · {c.ward} · {c.marka} মার্কা</p>
    </main>
  );
}
