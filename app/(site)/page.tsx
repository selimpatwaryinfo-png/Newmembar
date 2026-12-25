import { getSettings } from "@/lib/settings";
import Countdown from "@/components/Countdown";
import ShareSite from "@/components/ShareSite";
import { AlertTriangle, Calendar, Card, Chat, Check, Clock, Facebook, Image as ImageIcon, MapPin, Phone, Search, User, Users } from "@/components/Icons";
import { toBn } from "@/lib/bn";
import { getManifesto } from "@/lib/manifesto";

export const revalidate = 30; // অ্যাডমিনে বদলালে সর্বোচ্চ ৩০ সেকেন্ডে সাইটে দেখাবে

const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
function bnLongDate(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const bd = new Date(d.getTime() + 6 * 3600 * 1000); // বাংলাদেশ সময়
  return `${toBn(bd.getUTCDate())} ${BN_MONTHS[bd.getUTCMonth()]} ${toBn(bd.getUTCFullYear())}`;
}

export default async function Home() {
  const c = await getSettings();
  const gallery = c.gallery ?? [];
  const manifesto = getManifesto(c);
  const wa = c.whatsapp ? `https://wa.me/${c.whatsapp}` : "";
  const shareText = `${c.marka} মার্কায় ভোট দিন — ${c.name}। আপনার ভোটার স্লিপ খুঁজুন:`;
  const date = bnLongDate(c.electionDate);

  return (
    <>

      <main>
        <section className="hero">
          <div className="hero-glow" aria-hidden />
          <div className="hero-in">
            <span className="eyebrow"><span className="dot" /> ইউনিয়ন পরিষদ নির্বাচন {date && `· ${date}`}</span>
            <div className="hero-grid">
              <div className="hero-photo-wrap">
                <img src={c.photo} alt={c.name} className="hero-photo" />
                <div className="marka-badge">
                  <img src={c.markaImage} alt={c.marka} />
                </div>
              </div>
              <div className="hero-text">
                <p className="hero-post">{c.post}</p>
                <h1>{c.name}</h1>
                <div className="chips">
                  <span>{c.ward}</span>
                  <span>{c.union}</span>
                </div>
              </div>
            </div>

            <div className="vote-for">
              <div>
                <small>ভোট দিন</small>
                <b>{c.marka}</b>
                <small>মার্কায়</small>
              </div>
              <img src={c.markaImage} alt="" />
            </div>

            <p className="slogan">“{c.slogan}”</p>

            <div className="hero-cta">
              {c.slipEnabled
                ? <a href="/slip" className="btn-light"><Search size={20} /> ভোটার স্লিপ খুঁজুন</a>
                : <a href="/about" className="btn-light"><User size={20} /> প্রার্থী পরিচিতি</a>}
              {c.phone && <a href={`tel:${c.phone}`} className="btn-glass"><Phone size={20} /> কল করুন</a>}
            </div>

            <div className="cd-wrap">
              <p className="cd-title"><Clock size={16} /> ভোটের বাকি</p>
              <Countdown target={c.electionDate} />
            </div>
          </div>
        </section>


        <section className="section first">
          <a href="/about" className="about-teaser">
            <img src={c.photo} alt="" />
            <div>
              <span className="kicker">প্রার্থী পরিচিতি</span>
              <b>{c.name}</b>
              {(c.political ?? []).filter((p) => p.current).map((p) => <small key={p.role}>{p.role}{p.org ? `, ${p.org}` : ""}</small>)}
              <em>ব্যক্তিগত ও রাজনৈতিক পরিচিতি দেখুন →</em>
            </div>
          </a>
        </section>

        <section className="section" id="promises">
          <a href="/manifesto" className="mf-teaser">
            <span className="kicker light">নির্বাচনী অঙ্গীকারনামা</span>
            <b>{manifesto.tagline}</b>
            <p>{toBn(manifesto.sections.length)}টি বিষয়ে {toBn(manifesto.sections.reduce((a, x) => a + x.items.length, 0))}টি অঙ্গীকার</p>
            <div className="mf-teaser-grid">
              {manifesto.sections.slice(0, 6).map((x) => <span key={x.title}>{x.title}</span>)}
            </div>
            <em>পুরো অঙ্গীকারনামা পড়ুন →</em>
          </a>
        </section>

        <section className="section" id="center">
          <div className="section-head">
            <span className="kicker">ভোটের দিন</span>
            <h2>যা জানা দরকার</h2>
          </div>
          <div className="info-list">
            <div className="info">
              <span className="info-ic"><MapPin size={20} /></span>
              <div>
                <small>ভোটকেন্দ্র</small>
                <b>{c.pollingCenter}</b>
                {c.pollingCenterMap && <a href={c.pollingCenterMap} target="_blank" rel="noreferrer">ম্যাপে দেখুন →</a>}
              </div>
            </div>
            {date && (
              <div className="info">
                <span className="info-ic"><Calendar size={20} /></span>
                <div><small>ভোটের তারিখ</small><b>{date}</b></div>
              </div>
            )}
            <div className="info">
              <span className="info-ic"><Card size={20} /></span>
              <div><small>সাথে নিন</small><b>জাতীয় পরিচয়পত্র (NID) আর ভোটার স্লিপ</b></div>
            </div>
            <div className="info">
              <span className="info-ic"><Users size={20} /></span>
              <div><small>বুথ</small><b>পুরুষ ও মহিলাদের জন্য আলাদা বুথ, সিরিয়াল নম্বর মনে রাখুন</b></div>
            </div>
          </div>
          <a href="/guide" className="guide-link">
            <span className="info-ic"><AlertTriangle size={20} /></span>
            <div><b>ভোটার সচেতনতা ও নির্বাচনী নির্দেশিকা</b><small>ভোটের আগে, ভোটের সময় ও পরে যা করবেন — পড়ুন →</small></div>
          </a>
        </section>

        {gallery.length > 0 && (
          <section className="section" id="gallery">
            <div className="section-head">
              <span className="kicker">ফটো গ্যালারি</span>
              <h2>মাঠে-ময়দানে আমরা</h2>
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
                  <b>আরও দেখুন</b>
                  <small>{gallery.length > 3 ? `+${toBn(gallery.length - 3)} ছবি` : "পুরো গ্যালারি"}</small>
                </div>
              </a>
            </div>
          </section>
        )}

        <section className="section">
          <div className="final-cta">
            <img src={c.markaImage} alt="" />
            <h3>{c.marka} মার্কায় ভোট দিয়ে<br />{c.name}-কে জয়যুক্ত করুন</h3>
            <ShareSite text={shareText} className="btn-light" label="বন্ধুদের সাথে শেয়ার করুন" />
          </div>
        </section>

        <footer className="footer">
          <p><b>{c.name}</b> · {c.post}</p>
          <p>{c.ward}, {c.union}, {c.upazila}</p>
          {c.facebook && <a href={c.facebook} target="_blank" rel="noreferrer" className="fb"><Facebook size={18} /> ফেসবুক পেজ</a>}
        </footer>
      </main>
    </>
  );
}
