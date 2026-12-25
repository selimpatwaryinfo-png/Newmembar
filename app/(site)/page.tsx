import { getSite } from "@/lib/site";
import { voteAndName } from "@/lib/marka";
import Countdown from "@/components/Countdown";
import ShareSite from "@/components/ShareSite";
import { AlertTriangle, Calendar, Card, Clock, Facebook, Image as ImageIcon, MapPin, Phone, Search, User, Users } from "@/components/Icons";
import { longDate } from "@/lib/i18n";
import { textEm } from "@/lib/fit";
import FitLine from "@/components/FitLine";
import { getManifesto } from "@/lib/manifesto";

export default async function Home() {
  const { c, lang, t, n } = await getSite();
  const gallery = c.gallery ?? [];
  const manifesto = getManifesto(c, lang);
  const total = manifesto.sections.reduce((a, x) => a + x.items.length, 0);
  const marka = c.marka || t("এখনো নির্ধারিত হয়নি", "Not decided yet");
  const shareText = voteAndName(t, c.marka, c.name) + t("। আপনার ভোটার স্লিপ খুঁজুন:", ". Find your voter slip:");
  const date = longDate(c.electionDate, lang);

  return (
    <>

      <main>
        <section className="hero">
          <div className="hero-glow" aria-hidden />
          <div className="hero-in">
            <span className="eyebrow"><span className="dot" /> {t("ইউনিয়ন পরিষদ নির্বাচন", "Union Parishad Election")} {date && `· ${date}`}</span>
            <div className="hero-grid">
              <div className="hero-photo-wrap">
                <img src={c.photo} alt={c.name} className="hero-photo" />
                <div className="marka-badge">
                  <img src={c.markaImage} alt={c.marka} />
                </div>
              </div>
              <div className="hero-text">
                <p className="hero-post">{c.post}</p>
                <FitLine as="h1" em={textEm(c.name)} max={34} wide={42}>{c.name}</FitLine>
                <FitLine className="chips" em={textEm(c.ward) + textEm(c.union)} max={12.5}>
                  <span>{c.ward}</span>
                  <span>{c.union}</span>
                </FitLine>
              </div>
            </div>

            <div className="vote-for">
              <div>
                <small>{c.marka ? t("ভোট দিন", "Vote for") : t("নির্বাচনী প্রতীক", "Election symbol")}</small>
                <FitLine as="b" em={textEm(marka)} max={c.marka ? 38 : 28}>{marka}</FitLine>
                <small>{c.marka ? t("মার্কায়", "symbol") : t("নির্ধারিত হলে এখানে দেখানো হবে", "It will be shown here once decided")}</small>
              </div>
              <img src={c.markaImage} alt="" />
            </div>

            <p className="slogan">“{c.slogan}”</p>

            <div className="hero-cta">
              {c.slipEnabled
                ? <a href="/slip" className="btn-light"><Search size={20} /> {t("ভোটার স্লিপ খুঁজুন", "Find voter slip")}</a>
                : <a href="/about" className="btn-light"><User size={20} /> {t("প্রার্থী পরিচিতি", "About the candidate")}</a>}
              {c.phone && <a href={`tel:${c.phone}`} className="btn-glass"><Phone size={20} /> {t("কল করুন", "Call")}</a>}
            </div>

            <div className="cd-wrap">
              <p className="cd-title"><Clock size={16} /> {t("ভোটের বাকি", "Time left to vote")}</p>
              <Countdown target={c.electionDate} />
            </div>
          </div>
        </section>


        <section className="section first">
          <a href="/about" className="about-teaser">
            <img src={c.photo} alt="" />
            <div>
              <span className="kicker">{t("প্রার্থী পরিচিতি", "About the candidate")}</span>
              <b>{c.name}</b>
              {(c.political ?? []).filter((p) => p.current).map((p) => <small key={p.role}>{p.role}{p.org ? `, ${p.org}` : ""}</small>)}
              <em>{t("ব্যক্তিগত ও রাজনৈতিক পরিচিতি দেখুন →", "See personal and political profile →")}</em>
            </div>
          </a>
        </section>

        <section className="section" id="promises">
          <a href="/manifesto" className="mf-teaser">
            <span className="kicker light">{t("নির্বাচনী অঙ্গীকারনামা", "Election pledge")}</span>
            <b>{manifesto.tagline}</b>
            <p>{t(`${n(manifesto.sections.length)}টি বিষয়ে ${n(total)}টি অঙ্গীকার`, `${total} pledges on ${manifesto.sections.length} topics`)}</p>
            <div className="mf-teaser-grid">
              {manifesto.sections.slice(0, 6).map((x) => <span key={x.title}>{x.title}</span>)}
            </div>
            <em>{t("পুরো অঙ্গীকারনামা পড়ুন →", "Read the full pledge →")}</em>
          </a>
        </section>

        <section className="section" id="center">
          <div className="section-head">
            <span className="kicker">{t("ভোটের দিন", "Voting day")}</span>
            <h2>{t("যা জানা দরকার", "What you need to know")}</h2>
          </div>
          <div className="info-list">
            <div className="info">
              <span className="info-ic"><MapPin size={20} /></span>
              <div>
                <small>{t("ভোটকেন্দ্র", "Polling centre")}</small>
                <b>{c.pollingCenter}</b>
                {c.pollingCenterMap && <a href={c.pollingCenterMap} target="_blank" rel="noreferrer">{t("ম্যাপে দেখুন →", "See on map →")}</a>}
              </div>
            </div>
            {date && (
              <div className="info">
                <span className="info-ic"><Calendar size={20} /></span>
                <div><small>{t("ভোটের তারিখ", "Date of voting")}</small><b>{date}</b></div>
              </div>
            )}
            <div className="info">
              <span className="info-ic"><Card size={20} /></span>
              <div><small>{t("সাথে নিন", "Bring with you")}</small><b>{t("জাতীয় পরিচয়পত্র (NID) আর ভোটার স্লিপ", "National ID card (NID) and voter slip")}</b></div>
            </div>
            <div className="info">
              <span className="info-ic"><Users size={20} /></span>
              <div><small>{t("বুথ", "Booth")}</small><b>{t("পুরুষ ও মহিলাদের জন্য আলাদা বুথ, সিরিয়াল নম্বর মনে রাখুন", "Separate booths for men and women; remember your serial number")}</b></div>
            </div>
          </div>
          <a href="/guide" className="guide-link">
            <span className="info-ic"><AlertTriangle size={20} /></span>
            <div><b>{t("ভোটার সচেতনতা ও নির্বাচনী নির্দেশিকা", "Voter awareness and election guide")}</b><small>{t("ভোটের আগে, ভোটের সময় ও পরে যা করবেন — পড়ুন →", "What to do before, during and after voting →")}</small></div>
          </a>
        </section>

        {gallery.length > 0 && (
          <section className="section" id="gallery">
            <div className="section-head">
              <span className="kicker">{t("ফটো গ্যালারি", "Photo gallery")}</span>
              <h2>{t("মাঠে-ময়দানে আমরা", "Out among the people")}</h2>
            </div>
            <div className="home-gal">
              {gallery.slice(0, 3).map((g, i) => (
                <a key={g.url + i} href={g.url} target="_blank" rel="noreferrer" className="g-item">
                  <img src={g.url} alt={g.caption || ""} loading="lazy" />
                  {g.caption && <span>{g.caption}</span>}
                </a>
              ))}
              <a href="/gallery" className="g-more">
                {gallery[3] && <img src={gallery[3].url} alt="" loading="lazy" />}
                <div>
                  <ImageIcon size={26} />
                  <b>{t("আরও দেখুন", "See more")}</b>
                  <small>{gallery.length > 3 ? t(`+${n(gallery.length - 3)} ছবি`, `+${gallery.length - 3} photos`) : t("পুরো গ্যালারি", "Full gallery")}</small>
                </div>
              </a>
            </div>
          </section>
        )}

        <section className="section">
          <div className="final-cta">
            <img src={c.markaImage} alt="" />
            <h3>{c.marka ? t(`${c.marka} মার্কায় ভোট দিয়ে`, `Vote for ${c.marka}`) : t(`${c.ward}ের মেম্বার পদে`, `For Member of ${c.ward}`)}<br />{t(`${c.name}-কে জয়যুক্ত করুন`, `Help ${c.name} win`)}</h3>
            <ShareSite text={shareText} className="btn-light" label={t("বন্ধুদের সাথে শেয়ার করুন", "Share with friends")} />
          </div>
        </section>

        <footer className="footer">
          <p><b>{c.name}</b> · {c.post}</p>
          <p>{c.ward}, {c.union}, {c.upazila}</p>
          {c.facebook && <a href={c.facebook} target="_blank" rel="noreferrer" className="fb"><Facebook size={18} /> {t("ফেসবুক পেজ", "Facebook page")}</a>}
        </footer>
      </main>
    </>
  );
}
