import { getSettings } from "@/lib/settings";
import Countdown from "@/components/Countdown";
import ShareSite from "@/components/ShareSite";
import { AlertTriangle, Calendar, Card, Check, Facebook, Image as ImageIcon, MapPin, Phone, Search, User, Users } from "@/components/Icons";
import { Bunting, Crowd, Flag } from "@/components/Campaign";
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
  const shareText = `${c.marka} মার্কায় ভোট দিন — ${c.name}। আপনার ভোটার স্লিপ খুঁজুন:`;
  const date = bnLongDate(c.electionDate);

  return (
    <>
      <main className="home">
        <section className="cv-hero">
          <div className="cv-sun" aria-hidden />
          <Bunting />
          <p className="cv-eyebrow">ইউনিয়ন পরিষদ নির্বাচন {date && <b>{date}</b>}</p>
          <p className="cv-slogan">{c.slogan}</p>
          <div className="cv-stage">
            <Flag className="l" /><Flag className="r" />
            <div className="cv-photo"><img src={c.photo} alt={c.name} /></div>
            <Crowd marka={c.markaImage} />
          </div>
          <div className="cv-ribbon"><h1>{c.name}</h1></div>
          <div className="cv-who"><p>{c.post}</p><span>{c.ward}, {c.union}</span></div>
          <div className="cv-ballot">
            <img src={c.markaImage} alt={c.marka} />
            <div><small>আপনার মূল্যবান ভোট দিন</small><b>{c.marka}</b><em>মার্কায়</em></div>
            <svg viewBox="0 0 100 100" className="cv-tick" aria-hidden><circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="7" /><path d="M27 52L44 69L76 32" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div className="cv-cta">
            {c.slipEnabled
              ? <a href="/slip" className="btn-light"><Search size={20} /> ভোটার স্লিপ খুঁজুন</a>
              : <a href="/about" className="btn-light"><User size={20} /> প্রার্থী পরিচিতি</a>}
            {c.phone && <a href={`tel:${c.phone}`} className="btn-glass"><Phone size={20} /> কল করুন</a>}
          </div>
        </section>
        <div className="cv-ticker" aria-hidden><div>{Array.from({ length: 10 }, (_, i) => <span key={i}>{c.marka} মার্কায় ভোট দিন <i>★</i> {c.name} <i>★</i></span>)}</div></div>

        <section className="cv-count">
          <h2>ভোটের আর বাকি</h2>
          <Countdown target={c.electionDate} />
        </section>

        <section className="section cv-pledge" id="promises">
          <div className="section-head"><h2>আমার অঙ্গীকার</h2></div>
          <ul>
            {manifesto.sections.slice(0, 6).map((x, i) => <li key={x.title}><a href={`/manifesto#mf-${i + 1}`}><Check size={20} /><span><b>{x.title}</b>{x.items[0]}</span></a></li>)}
          </ul>
          <a href="/manifesto" className="btn-primary">পুরো অঙ্গীকারনামা পড়ুন</a>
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
            <Bunting />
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
