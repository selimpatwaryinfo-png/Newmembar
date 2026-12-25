"use client";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getAdminClient } from "@/lib/supabase";
import { defaultSettings, mergeSettings, type Settings } from "@/lib/settings";
import { toBn } from "@/lib/bn";
import { parsePolitical, type EnKey } from "@/lib/i18n";
import { manifestoEn } from "@/lib/manifesto.en";
import { shrinkImage } from "@/lib/image";
import { manifesto as defaultManifesto, manifestoToText, parseManifesto } from "@/lib/manifesto";
import { Trash, Upload, User, Briefcase, MapPin, Phone, Chat, Image as ImageIc, Flag, Star, Book, Users, Megaphone, Shield, Mail, Eye, LogOut, External, Save, Settings2, Search, Check, AlertTriangle, Camera } from "@/components/Icons";

type TextKey = Exclude<keyof Settings, "promises" | "gallery" | "bio" | "political" | "slipEnabled" | "smsEnabled" | "manifestoText" | "en">;
type Row = { id: number; name: string; phone: string | null; area: string | null; note?: string | null; message?: string | null; photos?: string[] | null; created_at: string };
type Field = { key: TextKey; label: string; placeholder?: string; wide?: boolean; type?: string };
const GROUPS: { id: string; title: string; sub: string; icon: React.ReactNode; fields: Field[] }[] = [
  { id: "basic", title: "প্রার্থীর তথ্য", sub: "নাম, পদ, ওয়ার্ড, মার্কা, স্লোগান", icon: <User size={20} />, fields: [
    { key: "name", label: "প্রার্থীর নাম" },
    { key: "post", label: "পদ" },
    { key: "ward", label: "ওয়ার্ড" },
    { key: "union", label: "ইউনিয়ন" },
    { key: "upazila", label: "উপজেলা ও জেলা" },
    { key: "marka", label: "মার্কার নাম", placeholder: "যেমন: তালা" },
    { key: "slogan", label: "স্লোগান", wide: true },
  ] },
  { id: "personal", title: "ব্যক্তিগত পরিচিতি", sub: "পেশা, শিক্ষা, পিতা-মাতা, ঠিকানা", icon: <Briefcase size={20} />, fields: [
    { key: "profession", label: "পেশা", placeholder: "যেমন: ব্যবসায়ী ও সমাজসেবক" },
    { key: "education", label: "শিক্ষাগত যোগ্যতা", placeholder: "যেমন: স্নাতক" },
    { key: "father", label: "পিতার নাম" },
    { key: "mother", label: "মাতার নাম" },
    { key: "dob", label: "জন্ম তারিখ", placeholder: "যেমন: ১৫/০১/১৯৮০" },
    { key: "religion", label: "ধর্ম" },
    { key: "village", label: "গ্রাম" },
    { key: "postOffice", label: "পোস্ট অফিস" },
    { key: "thana", label: "উপজেলা/থানা" },
    { key: "district", label: "জেলা" },
    { key: "division", label: "বিভাগ" },
    { key: "nationality", label: "জাতীয়তা" },
  ] },
  { id: "vote", title: "ভোট ও কেন্দ্র", sub: "নির্বাচনের তারিখ, ভোটকেন্দ্র, এলাকা", icon: <MapPin size={20} />, fields: [
    { key: "pollingCenter", label: "ভোটকেন্দ্রের নাম", wide: true },
    { key: "pollingCenterMap", label: "ভোটকেন্দ্রের গুগল ম্যাপ লিংক (ঐচ্ছিক)", wide: true, type: "url" },
    { key: "voterArea", label: "ভোটার এলাকা (টোকেনে দেখাবে)", wide: true },
  ] },
  { id: "contact", title: "যোগাযোগ", sub: "ফোন, হোয়াটসঅ্যাপ, ফেসবুক", icon: <Phone size={20} />, fields: [
    { key: "phone", label: "ফোন নম্বর", placeholder: "01XXXXXXXXX", type: "tel" },
    { key: "whatsapp", label: "হোয়াটসঅ্যাপ নম্বর", placeholder: "8801XXXXXXXXX", type: "tel" },
    { key: "facebook", label: "ফেসবুক পেজ লিংক (ঐচ্ছিক)", wide: true, type: "url" },
  ] },
];
// ইংরেজি সংস্করণের ঘর (উপরের ঘরগুলোর মধ্যে যেগুলোর ইংরেজি লাগে)
const EN_FIELDS = GROUPS.flatMap((g) => g.fields).filter((f): f is Field & { key: TextKey & EnKey } => f.key in defaultSettings.en);
const waLink = (n: string) => { const d = n.replace(/\D/g, ""); return `https://wa.me/${d.startsWith("0") ? "88" + d : d}`; };

function Section({ id, title, sub, icon, open, setOpen, children }: { id: string; title: string; sub: string; icon: React.ReactNode; open: string; setOpen: (v: string) => void; children: React.ReactNode }) {
  const isOpen = open === id;
  return (
    <section className={`ad-sec${isOpen ? " open" : ""}`}>
      <button type="button" className="ad-sec-sum" onClick={() => setOpen(isOpen ? "" : id)} aria-expanded={isOpen}>
        <span className="ad-sec-ic">{icon}</span>
        <span className="ad-sec-t"><b>{title}</b><small>{sub}</small></span>
        <span className="ad-chev" />
      </button>
      {isOpen && <div className="ad-sec-body">{children}</div>}
    </section>
  );
}


export default function AdminPage() {
  const sb = getAdminClient();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [s, setS] = useState<Settings>(defaultSettings);
  const [promisesText, setPromisesText] = useState(defaultSettings.promises.join("\n"));
  const polToText = (p: Settings["political"]) => p.map((x) => [x.role, x.org, x.current ? "বর্তমান" : x.period].join(" | ")).join("\n");
  const [politicalText, setPoliticalText] = useState(polToText(defaultSettings.political));
  const [mfText, setMfText] = useState(manifestoToText(defaultManifesto));
  const [mfTextEn, setMfTextEn] = useState(manifestoToText(manifestoEn, "en"));
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [stats, setStats] = useState<{ gender: string; total: number }[]>([]);
  const [tab, setTab] = useState<"settings" | "volunteers" | "requests">("settings");
  const [rows, setRows] = useState<Row[]>([]);
  const [rowsMsg, setRowsMsg] = useState("");
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [showPw, setShowPw] = useState(false);
  const [query, setQuery] = useState("");
  const [openSec, setOpenSec] = useState("images");
  const [savedSlip, setSavedSlip] = useState(true);
  const [sms, setSms] = useState<{ configured: boolean; balance: string | null; today: number | null } | null>(null);
  const [counts, setCounts] = useState({ volunteers: 0, requests: 0 });

  useEffect(() => {
    if (!sb) return setReady(true);
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, ses) => setSession(ses));
    return () => sub.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (!sb || !session) return;
    (async () => {
      const { data: ok } = await sb.rpc("is_admin");
      setIsAdmin(!!ok);
      const { data } = await sb.from("site_settings").select("data").eq("id", 1).maybeSingle();
      const merged = mergeSettings(data?.data);
      setS(merged);
      setSavedSlip(merged.slipEnabled);
      setPromisesText(merged.promises.join("\n"));
      setPoliticalText(polToText(merged.political));
      setMfText(merged.manifestoText?.trim() ? merged.manifestoText : manifestoToText(defaultManifesto));
      setMfTextEn(merged.en.manifestoText.trim() ? merged.en.manifestoText : manifestoToText(manifestoEn, "en"));
      const st = await sb.rpc("voter_stats");
      if (st.data) setStats(st.data as { gender: string; total: number }[]);
      const [v, r] = await Promise.all([
        sb.from("volunteers").select("id", { count: "exact", head: true }),
        sb.from("requests").select("id", { count: "exact", head: true }),
      ]);
      setCounts({ volunteers: v.count ?? 0, requests: r.count ?? 0 });
      fetch("/api/sms/balance", { headers: { Authorization: `Bearer ${session.access_token}` } }).then((x) => (x.ok ? x.json() : null)).then((j) => j && setSms(j)).catch(() => {});
    })();
  }, [sb, session]);

  useEffect(() => {
    if (!sb || !session || tab === "settings") return;
    setRows([]);
    setQuery("");
    setRowsMsg("লোড হচ্ছে...");
    sb.from(tab).select("*").order("created_at", { ascending: false }).limit(500).then(({ data, error }) => {
      if (error) setRowsMsg("তালিকা আনা যায়নি। Supabase-এ 05_forms.sql চালানো হয়েছে কিনা দেখুন।");
      else {
        setRows((data ?? []) as Row[]);
        setRowsMsg(data && data.length ? "" : "এখনো কেউ জমা দেয়নি।");
        const paths = ((data ?? []) as Row[]).flatMap((r) => r.photos ?? []);
        if (paths.length) sb.storage.from("requests").createSignedUrls(paths, 3600).then(({ data: urls }) => {
          const map: Record<string, string> = {};
          for (const u of urls ?? []) if (u.path && u.signedUrl) map[u.path] = u.signedUrl;
          setPhotoUrls(map);
        });
      }
    });
  }, [sb, session, tab]);

  if (!sb) return <main className="ad-login"><p className="ad-alert err">Supabase যুক্ত হয়নি। Vercel-এ Environment Variables দিন।</p></main>;
  if (!ready) return <main className="ad-login"><div className="ad-spin" /></main>;

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setBusy(true);
    const { error } = await sb!.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setMsg("ইমেইল বা পাসওয়ার্ড ভুল।");
  }

  async function upload(file: File, kind: "photo" | "markaImage" | "gallery") {
    setMsg("");
    setBusy(true);
    try {
      const png = kind === "markaImage";
      const blob = await shrinkImage(file, png ? 600 : kind === "gallery" ? 1400 : 900, png ? "image/png" : "image/jpeg", 0.88);
      const ext = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg";
      const path = `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error } = await sb!.storage.from("site").upload(path, blob, { contentType: blob.type || "image/jpeg" });
      if (error) throw error;
      const { data } = sb!.storage.from("site").getPublicUrl(path);
      if (kind === "gallery") setS((p) => ({ ...p, gallery: [...(p.gallery ?? []), { url: data.publicUrl, caption: "" }] }));
      else setS((p) => ({ ...p, [kind]: data.publicUrl }));
      setMsg("ছবি আপলোড হয়েছে। নিচে 'সেভ করুন' চাপতে ভুলবেন না।");
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e);
      if (m === "unsupported") setMsg("ছবিটা খোলা যায়নি। JPG বা PNG ছবি দিন।");
      else if (/row-level security|unauthorized|403/i.test(m)) setMsg("ছবি রাখার অনুমতি নেই। এই ইমেইল অ্যাডমিন তালিকায় আছে কিনা দেখুন। (" + m + ")");
      else setMsg("ছবি আপলোড করা যায়নি: " + m);
    } finally {
      setBusy(false);
    }
  }

  async function removeRow(id: number) {
    if (!confirm("এটা মুছে ফেলবেন?")) return;
    const photos = rows.find((x) => x.id === id)?.photos ?? [];
    const { error } = await sb!.from(tab).delete().eq("id", id);
    if (!error && photos.length) await sb!.storage.from("requests").remove(photos);
    if (!error) { setRows((r) => r.filter((x) => x.id !== id)); setCounts((c) => ({ ...c, [tab]: Math.max(0, c[tab as "volunteers" | "requests"] - 1) })); }
  }

  async function save() {
    setMsg("");
    setBusy(true);
    const political = parsePolitical(politicalText);
    const en = { ...s.en, manifestoText: mfTextEn.trim() === manifestoToText(manifestoEn, "en").trim() ? "" : mfTextEn };
    const data: Settings = { ...s, en, political, manifestoText: mfText.trim() === manifestoToText(defaultManifesto).trim() ? "" : mfText, promises: promisesText.split("\n").map((x) => x.trim()).filter(Boolean) };
    const { error, count } = await sb!
      .from("site_settings")
      .update({ data, updated_at: new Date().toISOString() }, { count: "exact" })
      .eq("id", 1);
    setBusy(false);
    if (error || !count) setMsg("সেভ করা যায়নি। আপনার ইমেইল অ্যাডমিন তালিকায় আছে কিনা দেখুন।");
    else { setSavedSlip(data.slipEnabled); setMsg("সেভ হয়েছে! ৩০ সেকেন্ডের মধ্যে মূল সাইটে দেখাবে।"); }
  }

  if (!session)
    return (
      <main className="ad-login">
        <div className="ad-login-glow" />
        <form className="ad-login-card" onSubmit={login}>
          <div className="ad-login-logo"><Shield size={30} /></div>
          <h1>অ্যাডমিন প্যানেল</h1>
          <p className="ad-muted">ওয়েবসাইট পরিচালনা করতে লগইন করুন</p>
          <label className="ad-field">
            <span>ইমেইল</span>
            <div className="ad-input ic"><Mail size={18} /><input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@gmail.com" required /></div>
          </label>
          <label className="ad-field">
            <span>পাসওয়ার্ড</span>
            <div className="ad-input ic">
              <Shield size={18} />
              <input type={showPw ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
              <button type="button" className="ad-eye" onClick={() => setShowPw((v) => !v)} aria-label="পাসওয়ার্ড দেখুন"><Eye size={18} /></button>
            </div>
          </label>
          {msg && <p className="ad-alert err"><AlertTriangle size={16} /> {msg}</p>}
          <button className="ad-btn" disabled={busy}>{busy ? "অপেক্ষা করুন..." : "লগইন করুন"}</button>
          <a href="/" className="ad-back">← মূল সাইটে ফিরে যান</a>
        </form>
      </main>
    );

  const dateValue = (s.electionDate || "").slice(0, 16);
  const total = stats.reduce((a, b) => a + Number(b.total), 0);
  const male = stats.find((x) => x.gender === "male")?.total ?? 0;
  const female = stats.find((x) => x.gender === "female")?.total ?? 0;
  const q = query.trim().toLowerCase();
  const shown = q ? rows.filter((r) => [r.name, r.phone, r.area, r.note, r.message].some((v) => v && v.toLowerCase().includes(q))) : rows;
  const setEn = (key: EnKey, v: string) => setS((p) => ({ ...p, en: { ...p.en, [key]: v } }));
  const set = (key: TextKey, v: string) => setS((p) => ({ ...p, [key]: v }));

  return (
    <main className="ad">
      <header className="ad-head">
        <div className="ad-head-in">
          <img src={s.photo} alt="" className="ad-avatar" />
          <div className="ad-hello">
            <small>অ্যাডমিন প্যানেল</small>
            <b>{s.name}</b>
          </div>
          <a href="/" target="_blank" className="ad-hbtn" aria-label="সাইট দেখুন"><External size={19} /></a>
          <button className="ad-hbtn" onClick={() => sb!.auth.signOut()} aria-label="লগআউট"><LogOut size={19} /></button>
        </div>

        <div className="ad-stats">
          <div><span className="ad-st-ic a"><Users size={18} /></span><b>{toBn(total || "—")}</b><small>মোট ভোটার</small></div>
          <div><span className="ad-st-ic b"><User size={18} /></span><b>{toBn(male || "—")}</b><small>পুরুষ</small></div>
          <div><span className="ad-st-ic c"><User size={18} /></span><b>{toBn(female || "—")}</b><small>মহিলা</small></div>
        </div>
      </header>

      {isAdmin === false && <p className="ad-alert err ad-mx"><AlertTriangle size={16} /> এই ইমেইলটা অ্যাডমিন তালিকায় নেই, তাই সেভ হবে না।</p>}

      <nav className="ad-tabs">
        <button type="button" className={tab === "settings" ? "on" : ""} onClick={() => setTab("settings")}><Settings2 size={18} /> সেটিংস</button>
        <button type="button" className={tab === "volunteers" ? "on" : ""} onClick={() => setTab("volunteers")}><Users size={18} /> স্বেচ্ছাসেবক{counts.volunteers > 0 && <i>{toBn(counts.volunteers)}</i>}</button>
        <button type="button" className={tab === "requests" ? "on" : ""} onClick={() => setTab("requests")}><Megaphone size={18} /> দাবি{counts.requests > 0 && <i>{toBn(counts.requests)}</i>}</button>
      </nav>

      {tab !== "settings" && (
        <section className="ad-list">
          <div className="ad-list-head">
            <div>
              <h2>{tab === "volunteers" ? "স্বেচ্ছাসেবক" : "সমস্যা ও দাবি"}</h2>
              <small className="ad-muted">{rows.length > 0 ? `মোট ${toBn(rows.length)} টি জমা` : " "}</small>
            </div>
          </div>
          {rows.length > 0 && (
            <div className="ad-input ic ad-search"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="নাম, ফোন বা এলাকা দিয়ে খুঁজুন" /></div>
          )}
          {rowsMsg && <div className="ad-empty">{tab === "volunteers" ? <Users size={34} /> : <Megaphone size={34} />}<p>{rowsMsg}</p></div>}
          {shown.map((r) => (
            <article key={r.id} className="ad-item">
              <div className="ad-item-top">
                <span className="ad-initial">{r.name.trim().charAt(0)}</span>
                <div className="ad-item-who">
                  <b>{r.name}</b>
                  <small>{new Date(r.created_at).toLocaleString("bn-BD", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</small>
                </div>
                <button className="ad-del" onClick={() => removeRow(r.id)} aria-label="মুছুন"><Trash size={17} /></button>
              </div>
              {r.area && <span className="ad-chip"><MapPin size={14} /> {r.area}</span>}
              {(r.note || r.message) && <p className="ad-item-msg">{r.note || r.message}</p>}
              {r.photos && r.photos.length > 0 && (
                <div className="ad-photos">
                  {r.photos.map((ph) => photoUrls[ph] ? <a key={ph} href={photoUrls[ph]} target="_blank" rel="noreferrer"><img src={photoUrls[ph]} alt="" /></a> : <span key={ph} />)}
                </div>
              )}
              {r.phone && (
                <div className="ad-item-act">
                  <a href={`tel:${r.phone}`} className="call"><Phone size={16} /> {r.phone}</a>
                  <a href={waLink(r.phone)} target="_blank" rel="noreferrer" className="wa"><Chat size={16} /> হোয়াটসঅ্যাপ</a>
                </div>
              )}
            </article>
          ))}
        </section>
      )}

      {tab === "settings" && (
        <div className="ad-secs">
          <div className={`ad-toggle${s.slipEnabled ? " on" : ""}`}>
            <span className="ad-sec-ic"><Search size={20} /></span>
            <span className="ad-sec-t">
              <b>ভোটার স্লিপ অপশন</b>
              <small>{s.slipEnabled ? "চালু: সাইটে স্লিপ খোঁজা যাবে" : "বন্ধ: সাইটে স্লিপ অপশন লুকানো"}</small>
            </span>
            <button type="button" role="switch" aria-checked={s.slipEnabled} aria-label="ভোটার স্লিপ চালু/বন্ধ" className="ad-switch" onClick={() => setS((p) => ({ ...p, slipEnabled: !p.slipEnabled }))}><i /></button>
          </div>
          <div className={`ad-toggle${s.smsEnabled ? " on" : ""}`}>
            <span className="ad-sec-ic"><Chat size={20} /></span>
            <span className="ad-sec-t">
              <b>স্লিপ SMS-এ পাঠানো</b>
              <small>
                {s.smsEnabled ? "চালু" : "বন্ধ"}
                {sms && (sms.configured ? ` · ব্যালেন্স ${sms.balance ?? "?"} টাকা · আজ ${toBn(sms.today ?? 0)}টি SMS` : " · SMS কোম্পানির কী এখনো Vercel-এ দেওয়া হয়নি")}
              </small>
            </span>
            <button type="button" role="switch" aria-checked={s.smsEnabled} aria-label="SMS চালু/বন্ধ" className="ad-switch" onClick={() => setS((p) => ({ ...p, smsEnabled: !p.smsEnabled }))}><i /></button>
          </div>
          {s.slipEnabled !== savedSlip && <p className="ad-hint ad-pending">পরিবর্তনটা কার্যকর করতে নিচে &quot;সেভ করুন&quot; চাপুন।</p>}
          <Section open={openSec} setOpen={setOpenSec} id="images" title="ছবি ও মার্কা" sub="প্রার্থীর ছবি আর মার্কার প্রতীক" icon={<Camera size={20} />}>
            <div className="ad-imgs">
              <label className="ad-img">
                <img src={s.photo} alt="" />
                <span><Upload size={16} /> প্রার্থীর ছবি</span>
                <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], "photo")} />
              </label>
              <label className="ad-img contain">
                <img src={s.markaImage} alt="" />
                <span><Upload size={16} /> মার্কার ছবি</span>
                <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], "markaImage")} />
              </label>
            </div>
            <p className="ad-hint">ছবিতে চাপ দিয়ে নতুন ছবি দিন। তারপর নিচে সেভ করুন।</p>
          </Section>

          {GROUPS.map((g) => (
            <Section open={openSec} setOpen={setOpenSec} key={g.id} id={g.id} title={g.title} sub={g.sub} icon={g.icon}>
              <div className="ad-grid">
                {g.id === "vote" && (
                  <label className="ad-field wide">
                    <span>নির্বাচনের তারিখ ও ভোট শুরুর সময় (বাংলাদেশ সময়)</span>
                    <div className="ad-input"><input type="datetime-local" value={dateValue} onChange={(e) => setS((p) => ({ ...p, electionDate: e.target.value ? `${e.target.value}:00+06:00` : "" }))} /></div>
                  </label>
                )}
                {g.fields.map((f) => (
                  <label key={f.key} className={`ad-field${f.wide ? " wide" : ""}`}>
                    <span>{f.label}</span>
                    <div className="ad-input"><input type={f.type ?? "text"} value={String(s[f.key] ?? "")} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} /></div>
                  </label>
                ))}
              </div>
            </Section>
          ))}

          <Section open={openSec} setOpen={setOpenSec} id="political" title="রাজনৈতিক পরিচিতি" sub="পদ ও দায়িত্বের তালিকা" icon={<Flag size={20} />}>
            <p className="ad-hint">প্রতি লাইনে একটা: <code>পদ | সংগঠন | সময়</code>। বর্তমান পদের সময়ে &quot;বর্তমান&quot; লিখুন।</p>
            <div className="ad-input"><textarea rows={7} value={politicalText} onChange={(e) => setPoliticalText(e.target.value)} /></div>
          </Section>

          <Section open={openSec} setOpen={setOpenSec} id="promises" title="অঙ্গীকার" sub="হোমপেজে দেখানো মূল অঙ্গীকার" icon={<Star size={20} />}>
            <p className="ad-hint">প্রতি লাইনে একটা অঙ্গীকার লিখুন।</p>
            <div className="ad-input"><textarea rows={7} value={promisesText} onChange={(e) => setPromisesText(e.target.value)} /></div>
          </Section>

          <Section open={openSec} setOpen={setOpenSec} id="slip-pdf" title="সব ভোটারের স্লিপ (PDF)" sub="A4 পাতায় ৮টি করে, প্রার্থীর নাম ও মার্কা সহ" icon={<Users size={20} />}>
            <p className="ad-hint">পুরুষ বা মহিলা বেছে নিন। পরের পেজে <b>PDF / প্রিন্ট</b> চাপুন, তারপর প্রিন্টার হিসেবে <b>Save as PDF</b> বেছে নিন।</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <a className="ad-btn" href="/admin/slips?g=male">পুরুষ ভোটার</a>
              <a className="ad-btn" href="/admin/slips?g=female">মহিলা ভোটার</a>
            </div>
          </Section>

          <Section open={openSec} setOpen={setOpenSec} id="manifesto" title="অঙ্গীকারনামা" sub={`${toBn(parseManifesto(mfText).sections.length)}টি বিষয়`} icon={<Megaphone size={20} />}>
            <p className="ad-hint"><code>## বিষয়ের নাম</code> দিয়ে নতুন বিষয় শুরু করুন, নিচে প্রতি লাইনে <code>- অঙ্গীকার</code>। <code>শিরোনাম:</code>, <code>ট্যাগলাইন:</code>, <code>নোট:</code>, <code>মূলমন্ত্র:</code> লাইনগুলো রাখুন। <code>## ভূমিকা</code>, <code>## ব্যক্তিগত অঙ্গীকার</code>, <code>## শপথ</code>, <code>## শেষ কথা</code> নাম বদলাবেন না।</p>
            <div className="ad-input"><textarea rows={16} value={mfText} onChange={(e) => setMfText(e.target.value)} /></div>
            <button type="button" className="ad-btn ghost" onClick={() => setMfText(manifestoToText(defaultManifesto))}>আগের লেখায় ফেরত যান</button>
          </Section>

          <Section open={openSec} setOpen={setOpenSec} id="bio" title="প্রার্থী পরিচিতি" sub="পরিচিতি পেজের লেখা" icon={<Book size={20} />}>
            <div className="ad-input"><textarea rows={7} value={s.bio} onChange={(e) => setS((p) => ({ ...p, bio: e.target.value }))} placeholder="প্রার্থীর সম্পর্কে কয়েক লাইন লিখুন" /></div>
          </Section>

          <Section open={openSec} setOpen={setOpenSec} id="english" title="ইংরেজি তথ্য (ঐচ্ছিক)" sub="সাইট ইংরেজিতে দেখলে এগুলো দেখাবে" icon={<External size={20} />}>
            <p className="ad-hint">যে ঘর খালি রাখবেন, ইংরেজিতেও সেটার বাংলা লেখাই দেখাবে।</p>
            <div className="ad-grid">
              {EN_FIELDS.map((f) => (
                <label key={f.key} className={`ad-field${f.wide ? " wide" : ""}`}>
                  <span>{f.label} (ইংরেজিতে)</span>
                  <div className="ad-input"><input value={s.en[f.key]} placeholder={String(s[f.key] ?? "")} onChange={(e) => setEn(f.key, e.target.value)} /></div>
                </label>
              ))}
              <label className="ad-field wide">
                <span>প্রার্থী পরিচিতি (ইংরেজিতে)</span>
                <div className="ad-input"><textarea rows={5} value={s.en.bio} onChange={(e) => setEn("bio", e.target.value)} /></div>
              </label>
              <label className="ad-field wide">
                <span>রাজনৈতিক পরিচিতি (ইংরেজিতে): Role | Organisation | Period, বর্তমান পদে Present</span>
                <div className="ad-input"><textarea rows={5} value={s.en.political} onChange={(e) => setEn("political", e.target.value)} /></div>
              </label>
              <label className="ad-field wide">
                <span>অঙ্গীকারনামা (ইংরেজিতে)</span>
                <div className="ad-input"><textarea rows={12} value={mfTextEn} onChange={(e) => setMfTextEn(e.target.value)} /></div>
              </label>
            </div>
          </Section>

          <Section open={openSec} setOpen={setOpenSec} id="gallery" title="ফটো গ্যালারি" sub={`${toBn((s.gallery ?? []).length)} টি ছবি`} icon={<ImageIc size={20} />}>
            <label className="ad-drop">
              <Upload size={22} />
              <b>ছবি যোগ করুন</b>
              <small>একসাথে কয়েকটা বেছে নিতে পারবেন</small>
              <input type="file" accept="image/*" multiple hidden onChange={async (e) => { const fs = Array.from(e.target.files ?? []); for (const f of fs) await upload(f, "gallery"); e.target.value = ""; }} />
            </label>
            <div className="ad-gal">
              {(s.gallery ?? []).map((g, i) => (
                <div key={g.url} className="ad-gal-item">
                  <img src={g.url} alt="" />
                  <input placeholder="ক্যাপশন (ঐচ্ছিক)" value={g.caption} onChange={(e) => setS((p) => ({ ...p, gallery: p.gallery.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)) }))} />
                  <button type="button" className="ad-del" onClick={() => setS((p) => ({ ...p, gallery: p.gallery.filter((_, j) => j !== i) }))} aria-label="মুছুন"><Trash size={16} /></button>
                </div>
              ))}
            </div>
          </Section>
        </div>
      )}

      {tab === "settings" && (
        <div className="ad-savebar">
          {msg && <p className={`ad-toast ${msg.includes("হয়েছে") ? "ok" : "err"}`}>{msg.includes("হয়েছে") ? <Check size={16} /> : <AlertTriangle size={16} />} {msg}</p>}
          <button className="ad-btn" onClick={save} disabled={busy}><Save size={19} /> {busy ? "অপেক্ষা করুন..." : "সেভ করুন"}</button>
        </div>
      )}
    </main>
  );
}
