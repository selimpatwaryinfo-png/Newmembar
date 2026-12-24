"use client";
import { useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { bnDate, toBn, toEn, type Voter } from "@/lib/bn";
import type { Settings } from "@/lib/settings";
import TokenCard from "./TokenCard";
import { ArrowLeft, Calendar, ChevronRight, Hash, Search, User } from "./Icons";

const MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 18 - 1900 + 1 }, (_, i) => THIS_YEAR - 18 - i);

export default function VoterSearch({ s }: { s: Settings }) {
  const [tab, setTab] = useState<"name" | "no">("name");
  const [name, setName] = useState("");
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [voterNo, setVoterNo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<Voter[] | null>(null);
  const [selected, setSelected] = useState<Voter | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  async function onSearch(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSelected(null);
    let params: { p_name: string | null; p_dob: string | null; p_voter_no: string | null };
    if (tab === "no") {
      const no = toEn(voterNo).replace(/\D/g, "");
      if (no.length < 10) return setError("পুরো ভোটার নম্বর দিন (১২ সংখ্যা)।");
      params = { p_name: null, p_dob: null, p_voter_no: no };
    } else {
      const n = name.trim();
      const anyDob = day || month || year;
      const fullDob = day && month && year;
      if (anyDob && !fullDob) return setError("জন্মতারিখের দিন, মাস ও বছর তিনটাই বাছাই করুন।");
      if (!fullDob && n.length < 2) return setError("নাম (কমপক্ষে ২ অক্ষর) অথবা পুরো জন্মতারিখ দিন।");
      params = {
        p_name: n.length >= 2 ? n : null,
        p_dob: fullDob ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}` : null,
        p_voter_no: null,
      };
    }
    if (!supabase) return setError("ডাটাবেস এখনো যুক্ত হয়নি (Supabase সেটিংস দেখুন)।");

    setLoading(true);
    const { data, error } = await supabase.rpc("search_voters", params);
    setLoading(false);
    if (error) return setError("সার্চ করতে সমস্যা হয়েছে, একটু পরে আবার চেষ্টা করুন।");
    const list = (data ?? []) as Voter[];
    setResults(list);
    if (list.length === 1) setSelected(list[0]);
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }

  return (
    <div>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "name"} className={tab === "name" ? "on" : ""} onClick={() => { setTab("name"); setError(""); }}>নাম ও জন্মতারিখ</button>
        <button type="button" role="tab" aria-selected={tab === "no"} className={tab === "no" ? "on" : ""} onClick={() => { setTab("no"); setError(""); }}>ভোটার নম্বর</button>
      </div>

      <form className="search-form" onSubmit={onSearch}>
        {tab === "name" ? (
          <>
            <label className="field">
              <span className="field-label">ভোটারের নাম</span>
              <span className="input-ic">
                <User size={18} />
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমন: আলমগীর" autoComplete="off" />
              </span>
            </label>
            <div className="field">
              <span className="field-label"><Calendar size={15} /> জন্মতারিখ</span>
              <div className="dob-row">
                <select value={day} onChange={(e) => setDay(e.target.value)} aria-label="দিন">
                  <option value="">দিন</option>
                  {Array.from({ length: 31 }, (_, i) => <option key={i} value={String(i + 1)}>{toBn(i + 1)}</option>)}
                </select>
                <select value={month} onChange={(e) => setMonth(e.target.value)} aria-label="মাস">
                  <option value="">মাস</option>
                  {MONTHS.map((m, i) => <option key={m} value={String(i + 1)}>{m}</option>)}
                </select>
                <select value={year} onChange={(e) => setYear(e.target.value)} aria-label="বছর">
                  <option value="">বছর</option>
                  {YEARS.map((y) => <option key={y} value={String(y)}>{toBn(y)}</option>)}
                </select>
              </div>
            </div>
          </>
        ) : (
          <label className="field">
            <span className="field-label">ভোটার নম্বর</span>
            <span className="input-ic">
              <Hash size={18} />
              <input value={voterNo} onChange={(e) => setVoterNo(e.target.value)} inputMode="numeric" placeholder="১২ সংখ্যার ভোটার নম্বর" />
            </span>
          </label>
        )}

        <button className="btn-primary" disabled={loading}>
          {loading ? <span className="spinner" /> : <Search size={20} />}
          {loading ? "খোঁজা হচ্ছে..." : "খুঁজুন"}
        </button>
        {tab === "name" && <p className="hint">নাম আর জন্মতারিখ দুটো দিলে দ্রুত সঠিক ফল পাবেন</p>}
        {error && <p className="alert">{error}</p>}
      </form>

      <div ref={resultsRef} className="results-anchor">
        {results && results.length === 0 && (
          <div className="empty">
            <b>কোনো ভোটার পাওয়া যায়নি</b>
            <p>বানান একটু বদলে বা নামের একটা অংশ (যেমন শুধু “করিম”) দিয়ে আবার চেষ্টা করুন।</p>
          </div>
        )}
        {results && results.length > 1 && !selected && (
          <div className="results">
            <p className="results-title">
              <b>{toBn(results.length)} জন</b> পাওয়া গেছে{results.length === 10 ? " · আরও নির্দিষ্ট করতে জন্মতারিখ দিন" : ""}
            </p>
            {results.map((v) => (
              <button key={v.gender + v.sl} className="result-item" onClick={() => setSelected(v)}>
                <span className={`avatar ${v.gender}`}>{v.name.replace(/^(মোঃ|মোসাঃ|মোছাঃ|মোসাম্মৎ|মোছাম্মৎ)\s*/, "").charAt(0)}</span>
                <span className="ri-text">
                  <b>{v.name}</b>
                  <span>পিতা: {v.father}</span>
                  <span>জন্ম: {bnDate(v.dob)} · সিরিয়াল {v.sl}</span>
                </span>
                <ChevronRight size={20} className="ri-arrow" />
              </button>
            ))}
          </div>
        )}
        {selected && (
          <div className="selected">
            {results && results.length > 1 && (
              <button className="btn-back" onClick={() => setSelected(null)}><ArrowLeft size={18} /> তালিকায় ফিরে যান</button>
            )}
            <TokenCard voter={selected} s={s} />
          </div>
        )}
      </div>
    </div>
  );
}
