"use client";
import { useEffect, useState } from "react";
import { getAdminClient } from "@/lib/supabase";
import { mergeSettings, type Settings } from "@/lib/settings";
import { bnDate, toBn } from "@/lib/bn";

type Row = { sl: string; sl_num: number; name: string; voter_no: string | null; father: string | null; mother: string | null; dob: string | null; address: string | null; area?: string | null; area_no?: string | null };
const PER_PAGE = 8;
const shortAddr = (a: string | null) => (a ?? "").split(",").slice(0, 2).map((x) => x.trim()).join(", ");
const realMarka = (m: string) => (m && m !== "মার্কার নাম" ? m : "");
const MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
// "২০২৭-০১-২১..." → "২১ জানুয়ারি, ২০২৭" (বাংলাদেশ সময়)
const electionDay = (iso: string) => {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const bd = new Date(d.getTime() + 6 * 3600e3);
  return `${toBn(bd.getUTCDate())} ${MONTHS[bd.getUTCMonth()]}, ${toBn(bd.getUTCFullYear())}`;
};
// ছবি একবার সাদা-কালো করে নেওয়া (CSS filter দিলে PDF অনেক বড় হয়ে যায়)
function useGray(src: string) {
  const [out, setOut] = useState("");
  useEffect(() => {
    if (!src) { setOut(""); return; }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const k = Math.min(1, 360 / img.naturalHeight);
        const c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        const x = c.getContext("2d")!;
        x.filter = "grayscale(1) contrast(1.1)";
        x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
        x.drawImage(img, 0, 0, c.width, c.height);
        setOut(c.toDataURL("image/jpeg", 0.8));
      } catch { setOut(src); }
    };
    img.onerror = () => setOut(src);
    img.src = src;
  }, [src]);
  return out;
}
// সিরিয়াল ৪ ঘরে: ১ → ০০০১
const pad = (sl: string) => (sl.length < 4 ? "০".repeat(4 - sl.length) + sl : sl);

// সব ভোটারের স্লিপ: A4 পাতায় ৮টি (১০৫ × ৭৪ মিমি)। প্রিন্ট → "Save as PDF" দিয়ে PDF।
export default function AdminSlips() {
  const sb = getAdminClient();
  const [gender, setGender] = useState<"male" | "female">("male");
  const [s, setS] = useState<Settings | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState("লোড হচ্ছে...");

  useEffect(() => {
    const g = new URLSearchParams(location.search).get("g");
    if (g === "female") setGender("female");
  }, []);

  useEffect(() => {
    if (!sb) { setMsg("Supabase সংযোগ নেই।"); return; }
    let dead = false;
    (async () => {
      setRows([]); setMsg("লোড হচ্ছে...");
      const { data: ses } = await sb.auth.getSession();
      if (!ses.session) { setMsg("আগে /admin থেকে লগইন করুন।"); return; }
      const { data: st } = await sb.from("site_settings").select("data").eq("id", 1).maybeSingle();
      setS(mergeSettings(st?.data));
      const all: Row[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await sb.rpc("admin_slip_voters", { p_gender: gender }).range(from, from + 999);
        if (error) { setMsg(error.code === "42501" ? "এই ইমেইলের এডমিন অনুমতি নেই।" : "লোড হয়নি। supabase/08_admin_slips.sql চালানো হয়েছে কি?"); return; }
        if (dead) return;
        all.push(...(data as Row[]));
        if (!data || data.length < 1000) break;
      }
      if (!dead) { setRows(all); setMsg(""); }
    })();
    return () => { dead = true; };
  }, [sb, gender]);

  const pages: Row[][] = [];
  for (let i = 0; i < rows.length; i += PER_PAGE) pages.push(rows.slice(i, i + PER_PAGE));
  const marka = s ? realMarka(s.marka) : "";
  const center = s && s.pollingCenter && s.pollingCenter !== "ভোটকেন্দ্রের নাম" ? s.pollingCenter : "";
  const gLabel = gender === "male" ? "পুরুষ" : "মহিলা";
  const markaImg = s && marka && s.markaImage && s.markaImage !== "/marka.svg" ? s.markaImage : "";
  const voteDay = s ? electionDay(s.electionDate) : "";
  const photoG = useGray(s?.photo ?? "");
  const markaG = useGray(markaImg);

  return (
    <div className="bs-root">
      <div className="bs-bar no-print">
        <a href="/admin" className="bs-back">← এডমিন</a>
        <div className="bs-tabs">
          <button className={gender === "male" ? "on" : ""} onClick={() => { setGender("male"); history.replaceState(null, "", "?g=male"); }}>পুরুষ</button>
          <button className={gender === "female" ? "on" : ""} onClick={() => { setGender("female"); history.replaceState(null, "", "?g=female"); }}>মহিলা</button>
        </div>
        <button className="bs-print" disabled={!rows.length || !photoG} onClick={() => window.print()}>PDF / প্রিন্ট</button>
        <p className="bs-info">
          {msg || `${gLabel} ভোটার ${toBn(rows.length)} জন · ${toBn(pages.length)} পাতা। "PDF / প্রিন্ট" চাপুন, তারপর প্রিন্টার হিসেবে "Save as PDF" বেছে নিন (কাগজ A4, মার্জিন None)।`}
        </p>
      </div>
      {s && pages.map((pg, i) => (
        <section className="bs-page" key={i}>
          {pg.map((v) => (
            <div className="bs-slip" key={`${v.area_no ?? ""}-${v.sl_num}`}>
              <div className="bs-card">
                <div className="bs-allah">আল্লাহ সর্বশক্তিমান</div>
                <div className="bs-photo">{photoG && <img src={photoG} alt="" />}</div>
                <div className="bs-head">
                  <div className="bs-title">আসন্ন {s.union} নির্বাচনে</div>
                  <div className="bs-sub">দলমত নির্বিশেষে জনগণের মনোনীত</div>
                  <div className="bs-post">মেম্বার পদপ্রার্থী · {s.ward}</div>
                  <div className="bs-cand">{s.name}-কে</div>
                </div>
                <div className="bs-mk">
                  {markaImg ? <img src={markaG || markaImg} alt="" /> : <div className="bs-mk-blank" />}
                  <b>{marka ? `${marka} মার্কায়` : "......... মার্কায়"}</b>
                  <span>ভোট দিন</span>
                </div>
                <div className="bs-info">
                  <div className="bs-rows">
                    <div className="bs-center">{v.area && <>এলাকা: <b>{v.area}</b> · </>}ভোটকেন্দ্র: {center ? <b>{center}</b> : <span className="line" />}</div>
                    <div className="bs-nm"><b>{pad(v.sl)}. নাম:</b> {v.name}</div>
                    <div><b>ভোটার নং:</b> <b>{v.voter_no}</b></div>
                    <div><b>{gender === "male" ? "পিতা" : "পিতা/স্বামী"}:</b> {v.father}</div>
                    <div><b>মাতা:</b> {v.mother}</div>
                    <div><b>জন্ম তারিখ:</b> {bnDate(v.dob)}</div>
                    <div className="bs-addr"><b>ঠিকানা:</b> {shortAddr(v.address)}</div>
                  </div>
                  <div className="bs-strip"><span>ভোটার স্লিপ</span></div>
                </div>
                <div className="bs-ft">আপনার মূল্যবান ভোট দিন{voteDay ? ` • ${voteDay}` : ""}</div>
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
