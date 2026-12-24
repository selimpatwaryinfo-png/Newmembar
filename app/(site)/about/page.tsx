import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { Bunting } from "@/components/Campaign";
import { Award, Calendar, Flag, Home, Landmark, Mail, MapPin, Moon, Star, User, Users } from "@/components/Icons";

export const revalidate = 30;
export async function generateMetadata(): Promise<Metadata> {
  const c = await getSettings();
  return { title: `প্রার্থী পরিচিতি | ${c.name}`, description: `${c.name} — ব্যক্তিগত ও রাজনৈতিক পরিচিতি` };
}

export default async function AboutPage() {
  const c = await getSettings();
  const personal = [
    { icon: <User size={18} />, label: "নাম", value: c.name },
    { icon: <Users size={18} />, label: "পিতা", value: c.father },
    { icon: <Users size={18} />, label: "মাতা", value: c.mother },
    { icon: <Calendar size={18} />, label: "জন্ম তারিখ", value: c.dob },
    { icon: <Home size={18} />, label: "গ্রাম", value: c.village },
    { icon: <Mail size={18} />, label: "পোস্ট অফিস", value: c.postOffice },
    { icon: <MapPin size={18} />, label: "থানা", value: c.thana },
    { icon: <Landmark size={18} />, label: "জেলা", value: c.district },
    { icon: <Moon size={18} />, label: "ধর্ম", value: c.religion },
    { icon: <Flag size={18} />, label: "জাতীয়তা", value: c.nationality },
    ...(c.profession ? [{ icon: <Award size={18} />, label: "পেশা", value: c.profession }] : []),
    ...(c.education ? [{ icon: <Award size={18} />, label: "শিক্ষা", value: c.education }] : []),
  ].filter((x) => x.value);
  const political = c.political ?? [];
  const current = political.filter((p) => p.current);

  return (
    <main>
      <section className="about-hero">
        <Bunting />
        <img src={c.photo} alt={c.name} className="about-photo" />
        <h1>{c.name}</h1>
        <p>{c.ward}ের {c.post}</p>
        <span className="about-marka"><img src={c.markaImage} alt="" /> {c.marka} মার্কা</span>
        {current.length > 0 && (
          <div className="about-current">
            {current.map((p) => (
              <span key={p.role}><Award size={15} /> {p.role}{p.org ? `, ${p.org}` : ""}</span>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <div className="section-head"><span className="kicker">ব্যক্তিগত</span><h2>ব্যক্তিগত পরিচিতি</h2></div>
        <div className="facts">
          {personal.map((f) => (
            <div className="fact" key={f.label}>
              <span className="fact-ic">{f.icon}</span>
              <div><small>{f.label}</small><b>{f.value}</b></div>
            </div>
          ))}
        </div>
      </section>

      {political.length > 0 && (
        <section className="section">
          <div className="section-head"><span className="kicker">রাজনৈতিক</span><h2>রাজনৈতিক পরিচিতি</h2></div>
          <ol className="timeline">
            {[...political].reverse().map((p, i) => (
              <li key={p.role + i} className={p.current ? "now" : ""}>
                <span className="tl-dot" />
                <div className="tl-card">
                  <span className="tl-period">{p.current ? "বর্তমান" : p.period}</span>
                  <b>{p.current ? "" : "সাবেক "}{p.role}</b>
                  {p.org && <small>{p.org}</small>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {c.bio && (
        <section className="section">
          <div className="section-head"><span className="kicker">পরিচিতি</span><h2>আমার কথা</h2></div>
          <div className="prose">
            {c.bio.split("\n").filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
          </div>
        </section>
      )}

      <section className="section">
        <a href="/manifesto" className="mf-teaser">
          <span className="kicker light">প্রতিশ্রুতি</span>
          <b>আমার নির্বাচনী অঙ্গীকারনামা</b>
          <p>জনসেবাই লক্ষ্য, এলাকার উন্নয়নই অঙ্গীকার</p>
          <em>পুরো অঙ্গীকারনামা পড়ুন →</em>
        </a>
      </section>

      <section className="section">
        <div className="final-cta">
          <Bunting />
          <img src={c.markaImage} alt="" />
          <h3>{c.ward}ের মেম্বার পদে<br />{c.marka} মার্কায় ভোট দিন</h3>
          {c.slipEnabled && <a href="/slip" className="btn-light"><Star size={20} /> আপনার ভোটার স্লিপ দেখুন</a>}
        </div>
      </section>
    </main>
  );
}
