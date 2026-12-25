import type { Metadata } from "next";
import { getSite } from "@/lib/site";
import { markaLabel, voteLine } from "@/lib/marka";
import { Award, Calendar, Flag, Home, Landmark, Mail, MapPin, Moon, Star, User, Users } from "@/components/Icons";

export async function generateMetadata(): Promise<Metadata> {
  const { c, t } = await getSite();
  return { title: `${t("প্রার্থী পরিচিতি", "About the candidate")} | ${c.name}`, description: `${c.name} — ${t("ব্যক্তিগত ও রাজনৈতিক পরিচিতি", "Personal and political profile")}` };
}

export default async function AboutPage() {
  const { c, t } = await getSite();
  const personal = [
    { icon: <User size={18} />, label: t("নাম", "Name"), value: c.name },
    { icon: <Users size={18} />, label: t("পিতা", "Father"), value: c.father },
    { icon: <Users size={18} />, label: t("মাতা", "Mother"), value: c.mother },
    { icon: <Calendar size={18} />, label: t("জন্ম তারিখ", "Date of birth"), value: c.dob },
    { icon: <Home size={18} />, label: t("গ্রাম", "Village"), value: c.village },
    { icon: <Mail size={18} />, label: t("পোস্ট অফিস", "Post office"), value: c.postOffice },
    { icon: <MapPin size={18} />, label: t("উপজেলা/থানা", "Upazila/Thana"), value: c.thana },
    { icon: <Landmark size={18} />, label: t("জেলা", "District"), value: c.district },
    { icon: <Landmark size={18} />, label: t("বিভাগ", "Division"), value: c.division },
    { icon: <Moon size={18} />, label: t("ধর্ম", "Religion"), value: c.religion },
    { icon: <Flag size={18} />, label: t("জাতীয়তা", "Nationality"), value: c.nationality },
    ...(c.profession ? [{ icon: <Award size={18} />, label: t("পেশা", "Profession"), value: c.profession }] : []),
    ...(c.education ? [{ icon: <Award size={18} />, label: t("শিক্ষা", "Education"), value: c.education }] : []),
  ].filter((x) => x.value);
  const political = c.political ?? [];
  const current = political.filter((p) => p.current);

  return (
    <main>
      <section className="about-hero">
        <img src={c.photo} alt={c.name} className="about-photo" />
        <h1>{c.name}</h1>
        <p>{t(`${c.ward}ের ${c.post}`, `${c.post}, ${c.ward}`)}</p>
        <span className="about-marka"><img src={c.markaImage} alt="" /> {markaLabel(t, c.marka, t("প্রতীক এখনো নির্ধারিত হয়নি", "Symbol not decided yet"))}</span>
        {current.length > 0 && (
          <div className="about-current">
            {current.map((p) => (
              <span key={p.role}><Award size={15} /> {p.role}{p.org ? `, ${p.org}` : ""}</span>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <div className="section-head"><span className="kicker">{t("ব্যক্তিগত", "Personal")}</span><h2>{t("ব্যক্তিগত পরিচিতি", "Personal profile")}</h2></div>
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
          <div className="section-head"><span className="kicker">{t("রাজনৈতিক", "Political")}</span><h2>{t("রাজনৈতিক পরিচিতি", "Political profile")}</h2></div>
          <ol className="timeline">
            {[...political].reverse().map((p, i) => (
              <li key={p.role + i} className={p.current ? "now" : ""}>
                <span className="tl-dot" />
                <div className="tl-card">
                  <span className="tl-period">{p.current ? t("বর্তমান", "Present") : p.period}</span>
                  <b>{p.current ? "" : t("সাবেক ", "Former ")}{p.role}</b>
                  {p.org && <small>{p.org}</small>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {c.bio && (
        <section className="section">
          <div className="section-head"><span className="kicker">{t("পরিচিতি", "Profile")}</span><h2>{t("আমার কথা", "In my words")}</h2></div>
          <div className="prose">
            {c.bio.split("\n").filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
          </div>
        </section>
      )}

      <section className="section">
        <a href="/manifesto" className="mf-teaser">
          <span className="kicker light">{t("প্রতিশ্রুতি", "Pledge")}</span>
          <b>{t("আমার নির্বাচনী অঙ্গীকারনামা", "My election pledge")}</b>
          <p>{t("জনসেবাই লক্ষ্য, এলাকার উন্নয়নই অঙ্গীকার", "Public service is the goal, local development is the pledge")}</p>
          <em>{t("পুরো অঙ্গীকারনামা পড়ুন →", "Read the full pledge →")}</em>
        </a>
      </section>

      <section className="section">
        <div className="final-cta">
          <img src={c.markaImage} alt="" />
          <h3>{t(`${c.ward}ের মেম্বার পদে`, `For Member of ${c.ward}`)}<br />{voteLine(t, c.marka, c.name)}</h3>
          {c.slipEnabled && <a href="/slip" className="btn-light"><Star size={20} /> {t("আপনার ভোটার স্লিপ দেখুন", "See your voter slip")}</a>}
        </div>
      </section>
    </main>
  );
}
