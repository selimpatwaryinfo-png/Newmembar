"use client";
import { useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import type { Settings } from "@/lib/settings";
import { areaLabel, bnDate, type Voter } from "@/lib/bn";
import { Chat, Download, Share } from "./Icons";
import { useLang } from "./LangProvider";

type P = { v: Voter; c: Settings; gender: string };
type Kind = "color" | "pos";

export default function TokenCard({ voter, s: c }: { voter: Voter; s: Settings }) {
  const { lang, t } = useLang();
  const colorRef = useRef<HTMLDivElement>(null);
  const posRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<Kind>("color");
  const [scale, setScale] = useState(1);
  const [boxH, setBoxH] = useState(0);
  const [busy, setBusy] = useState(false);
  const [smsOpen, setSmsOpen] = useState(false);
  const [smsPhone, setSmsPhone] = useState("");
  const [smsBusy, setSmsBusy] = useState(false);
  const [smsMsg, setSmsMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function sendSms(e: React.FormEvent) {
    e.preventDefault();
    setSmsBusy(true);
    setSmsMsg(null);
    try {
      const r = await fetch("/api/sms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ voter_no: voter.voter_no, phone: smsPhone, lang }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) setSmsMsg({ ok: true, text: t("SMS পাঠানো হয়েছে। কিছুক্ষণের মধ্যে ফোনে পৌঁছাবে।", "SMS sent. It will arrive shortly.") });
      else setSmsMsg({ ok: false, text: j.error || t("SMS পাঠানো যায়নি।", "The SMS could not be sent.") });
    } catch {
      setSmsMsg({ ok: false, text: t("SMS পাঠানো যায়নি। ইন্টারনেট সংযোগ দেখুন।", "The SMS could not be sent. Check your internet connection.") });
    } finally {
      setSmsBusy(false);
    }
  }

  // POS স্লিপ ৫৭৬ ডট (৮০মিমি) চওড়া; ফোনের পর্দায় ছোট করে দেখাই
  useEffect(() => {
    const el = boxRef.current;
    const inner = posRef.current;
    if (!el || !inner) return;
    const fit = () => {
      const sc = Math.min(1, el.clientWidth / 576);
      setScale(sc);
      setBoxH(inner.offsetHeight * sc);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [kind]);

  async function makeImage() {
    const node = kind === "pos" ? posRef.current : colorRef.current;
    if (!node) return null;
    const opt = { pixelRatio: kind === "pos" ? 1 : 2, cacheBust: true, backgroundColor: "#ffffff" };
    // প্রথমবার ফন্ট/ছবি লোড নিশ্চিত করতে দুবার রেন্ডার
    await toPng(node, opt);
    return toPng(node, opt);
  }

  const fileName = () => `voter-slip-${voter.area_no ? `${voter.area_no}-` : ""}${voter.sl}${kind === "pos" ? "-pos" : ""}.png`;

  async function download() {
    setBusy(true);
    try {
      const url = await makeImage();
      if (!url) return;
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName();
      a.click();
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    setBusy(true);
    try {
      const url = await makeImage();
      if (!url) return;
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], fileName(), { type: "image/png" });
      const text = `${voteBn(c)}। আপনার ভোটার স্লিপ খুঁজুন: ${location.origin}`;
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share(kind === "pos" ? { files: [file] } : { files: [file], text });
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
      }
    } catch {
      /* ব্যবহারকারী শেয়ার বাতিল করেছেন */
    } finally {
      setBusy(false);
    }
  }

  const p = { v: voter, c, gender: voter.gender === "female" ? "মহিলা" : "পুরুষ" };

  return (
    <div className="token-wrap">
      <div className="slip-kind" role="tablist" aria-label={t("স্লিপের ধরন", "Slip type")}>
        <button type="button" role="tab" aria-selected={kind === "color"} className={kind === "color" ? "on" : ""} onClick={() => setKind("color")}>
          <span className="sk-dot color" /> {t("রঙিন স্লিপ", "Colour slip")}
        </button>
        <button type="button" role="tab" aria-selected={kind === "pos"} className={kind === "pos" ? "on" : ""} onClick={() => setKind("pos")}>
          <span className="sk-dot pos" /> {t("সাদা-কালো (POS)", "Black & white (POS)")}
        </button>
      </div>

      {kind === "color" ? (
        <div className="token-frame f-poster">
          <div ref={colorRef} className="token d-poster"><Poster {...p} /></div>
        </div>
      ) : (
        <div ref={boxRef} className="pos-box" style={{ height: boxH || undefined }}>
          <div className="pos-scale" style={{ transform: `scale(${scale})` }}>
            <div ref={posRef} className="pos-print"><PosSlip {...p} /></div>
          </div>
        </div>
      )}

      {kind === "pos" && <p className="pos-hint">{t("৮০মিমি থার্মাল প্রিন্টারের মাপে (৫৭৬ ডট)। ডাউনলোড করে প্রিন্টারের অ্যাপ দিয়ে প্রিন্ট করুন।", "Sized for 80 mm thermal printers (576 dots). Download it and print from your printer app.")}</p>}

      <div className="token-actions">
        <button className="btn-primary" onClick={share} disabled={busy}>
          {busy ? <span className="spinner" /> : <Share size={20} />} {busy ? t("তৈরি হচ্ছে...", "Preparing...") : t("ছবি শেয়ার করুন", "Share image")}
        </button>
        <button className="btn-soft" onClick={download} disabled={busy}><Download size={20} /> {t("ডাউনলোড", "Download")}</button>
      </div>
      {c.smsEnabled && voter.voter_no && (
        <div className="sms-box">
          {!smsOpen ? (
            <button type="button" className="btn-outline sms-open" onClick={() => setSmsOpen(true)}><Chat size={19} /> {t("স্লিপ SMS-এ নিন", "Get the slip by SMS")}</button>
          ) : (
            <form className="sms-form" onSubmit={sendSms}>
              <label htmlFor="sms-phone">{t("যে মোবাইল নম্বরে স্লিপের তথ্য যাবে", "Mobile number to send the slip details to")}</label>
              <div className="sms-row">
                <input id="sms-phone" type="tel" inputMode="numeric" placeholder="01XXXXXXXXX" value={smsPhone} onChange={(e) => setSmsPhone(e.target.value)} maxLength={16} required />
                <button className="btn-primary" disabled={smsBusy}>{smsBusy ? t("পাঠানো হচ্ছে...", "Sending...") : t("পাঠান", "Send")}</button>
              </div>
              {smsMsg && <p className={smsMsg.ok ? "sms-ok" : "sms-err"}>{smsMsg.text}</p>}
            </form>
          )}
        </div>
      )}
      {kind === "pos" && <button type="button" className="btn-link pos-printbtn" onClick={() => window.print()}>{t("কম্পিউটার থেকে সরাসরি প্রিন্ট করুন", "Print directly from a computer")}</button>}
    </div>
  );
}

const voteBn = (c: Settings) => (c.marka ? `${c.marka} মার্কায় ভোট দিন` : `${c.name}-কে ভোট দিন`);

// ৩) পোস্টার (লাল-সবুজ নির্বাচনী)
function Poster({ v, c, gender }: P) {
  return (
    <div className="po">
      <div className="po-head">
        <div className="po-sun" />
        <img src={c.photo} alt="" className="po-photo" crossOrigin="anonymous" />
        <div className="po-cand">
          <small>{c.post}</small>
          <b>{c.name}</b>
          <small>{c.ward} · {c.union}</small>
        </div>
      </div>
      <div className="po-marka">
        <img src={c.markaImage} alt="" crossOrigin="anonymous" />
        {c.marka ? <span><b>{c.marka}</b> মার্কায় ভোট দিন</span> : <span className="po-name"><b>{c.name}</b>-কে ভোট দিন</span>}
      </div>
      <div className="po-body">
        <div className="po-row">
          <div className="po-sl"><small>সিরিয়াল</small><b>{v.sl}</b></div>
          <div className="po-who">
            <small>ভোটারের নাম</small>
            <h3>{v.name}</h3>
            <span className="po-chip">{gender} বুথ</span>
          </div>
        </div>
        <dl className="po-grid">
          <div><dt>পিতা</dt><dd>{v.father}</dd></div>
          <div><dt>মাতা</dt><dd>{v.mother}</dd></div>
          <div><dt>জন্মতারিখ</dt><dd>{bnDate(v.dob)}</dd></div>
          <div><dt>ভোটার নং</dt><dd>{v.voter_no}</dd></div>
          {v.area && <div className="full"><dt>ভোটার এলাকা</dt><dd>{areaLabel(v)}</dd></div>}
          <div className="full"><dt>ভোটকেন্দ্র</dt><dd>{c.pollingCenter}</dd></div>
        </dl>
      </div>
      <div className="po-foot">“{c.slogan}”</div>
    </div>
  );
}

// সাদা-কালো ল্যান্ডস্কেপ POS স্লিপ (প্রার্থীর ছবিসহ)
function PosSlip({ v, c, gender }: P) {
  return (
    <div className="ps">
      <div className="ps-l">
        <img src={c.photo} alt="" className="ps-photo" crossOrigin="anonymous" />
        <b>{c.name}</b>
        <small>{c.post.replace("সাধারণ সদস্য (মেম্বার)", "মেম্বার")}<br />{c.ward}</small>
        {c.marka && <div className="ps-mk"><img src={c.markaImage} alt="" crossOrigin="anonymous" />{c.marka}</div>}
      </div>
      <div className="ps-r">
        <div className="ps-top">
          <div><span className="ps-tag">ভোটার স্লিপ</span><h3>{v.name}</h3></div>
          <div className="ps-sl"><small>সিরিয়াল</small><b>{v.sl}</b></div>
        </div>
        <div className="ps-g">
          <div><small>পিতা</small><b>{v.father}</b></div>
          <div><small>মাতা</small><b>{v.mother}</b></div>
          <div><small>জন্ম তারিখ</small><b>{bnDate(v.dob)}</b></div>
          <div><small>ভোটার নং</small><b>{v.voter_no}</b></div>
          <div><small>বুথ</small><b>{gender}</b></div>
          <div><small>এলাকা</small><b>{areaLabel(v) || c.voterArea}</b></div>
          <div className="full"><small>ভোটকেন্দ্র</small><b>{c.pollingCenter}</b></div>
        </div>
        <div className="ps-ft">{voteBn(c)}</div>
      </div>
    </div>
  );
}
