"use client";
import { useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { bnDate, toEn, type Voter } from "@/lib/bn";
import { months } from "@/lib/i18n";
import type { Settings } from "@/lib/settings";
import TokenCard from "./TokenCard";
import { ArrowLeft, Calendar, ChevronRight, Hash, Search, User } from "./Icons";
import { useLang } from "./LangProvider";

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 18 - 1900 + 1 }, (_, i) => THIS_YEAR - 18 - i);

export default function VoterSearch({ s }: { s: Settings }) {
  const { lang, t, n } = useLang();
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
      if (no.length < 10) return setError(t("পুরো ভোটার নম্বর দিন (১২ সংখ্যা)।", "Enter the full voter number (12 digits)."));
      params = { p_name: null, p_dob: null, p_voter_no: no };
    } else {
      // তালিকার বানান NFC-তে রাখা, ফোনের কিবোর্ড য়/ড়/ঢ় অন্যভাবে পাঠাতে পারে
      const nm = name.trim().normalize("NFC");
      const anyDob = day || month || year;
      const fullDob = day && month && year;
      if (anyDob && !fullDob) return setError(t("জন্মতারিখের দিন, মাস ও বছর তিনটাই বাছাই করুন।", "Choose the day, month and year of birth."));
      if (!fullDob && nm.length < 2) return setError(t("নাম (কমপক্ষে ২ অক্ষর) অথবা পুরো জন্মতারিখ দিন।", "Enter a name (at least 2 letters) or the full date of birth."));
      params = {
        p_name: nm.length >= 2 ? nm : null,
        p_dob: fullDob ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}` : null,
        p_voter_no: null,
      };
    }
    if (!supabase) return setError(t("ডাটাবেস এখনো যুক্ত হয়নি (Supabase সেটিংস দেখুন)।", "The database is not connected yet."));

    setLoading(true);
    const { data, error } = await supabase.rpc("search_voters", params);
    setLoading(false);
    if (error) return setError(t("সার্চ করতে সমস্যা হয়েছে, একটু পরে আবার চেষ্টা করুন।", "The search failed. Please try again shortly."));
    const list = (data ?? []) as Voter[];
    setResults(list);
    if (list.length === 1) setSelected(list[0]);
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }

  return (
    <div>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "name"} className={tab === "name" ? "on" : ""} onClick={() => { setTab("name"); setError(""); }}>{t("নাম ও জন্মতারিখ", "Name & birth date")}</button>
        <button type="button" role="tab" aria-selected={tab === "no"} className={tab === "no" ? "on" : ""} onClick={() => { setTab("no"); setError(""); }}>{t("ভোটার নম্বর", "Voter number")}</button>
      </div>

      <form className="search-form" onSubmit={onSearch}>
        {tab === "name" ? (
          <>
            <label className="field">
              <span className="field-label">{t("ভোটারের নাম", "Voter's name")}</span>
              <span className="input-ic">
                <User size={18} />
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("যেমন: আলমগীর", "Type in Bangla, e.g. আলমগীর")} autoComplete="off" />
              </span>
            </label>
            <div className="field">
              <span className="field-label"><Calendar size={15} /> {t("জন্মতারিখ", "Date of birth")}</span>
              <div className="dob-row">
                <select value={day} onChange={(e) => setDay(e.target.value)} aria-label={t("দিন", "Day")}>
                  <option value="">{t("দিন", "Day")}</option>
                  {Array.from({ length: 31 }, (_, i) => <option key={i} value={String(i + 1)}>{n(i + 1)}</option>)}
                </select>
                <select value={month} onChange={(e) => setMonth(e.target.value)} aria-label={t("মাস", "Month")}>
                  <option value="">{t("মাস", "Month")}</option>
                  {months(lang).map((m, i) => <option key={m} value={String(i + 1)}>{m}</option>)}
                </select>
                <select value={year} onChange={(e) => setYear(e.target.value)} aria-label={t("বছর", "Year")}>
                  <option value="">{t("বছর", "Year")}</option>
                  {YEARS.map((y) => <option key={y} value={String(y)}>{n(y)}</option>)}
                </select>
              </div>
            </div>
          </>
        ) : (
          <label className="field">
            <span className="field-label">{t("ভোটার নম্বর", "Voter number")}</span>
            <span className="input-ic">
              <Hash size={18} />
              <input value={voterNo} onChange={(e) => setVoterNo(e.target.value)} inputMode="numeric" placeholder={t("১২ সংখ্যার ভোটার নম্বর", "12-digit voter number")} />
            </span>
          </label>
        )}

        <button className="btn-primary" disabled={loading}>
          {loading ? <span className="spinner" /> : <Search size={20} />}
          {loading ? t("খোঁজা হচ্ছে...", "Searching...") : t("খুঁজুন", "Search")}
        </button>
        {tab === "name" && <p className="hint">{t("নাম আর জন্মতারিখ দুটো দিলে দ্রুত সঠিক ফল পাবেন", "The voter list is in Bangla, so write the name in Bangla")}</p>}
        {error && <p className="alert">{error}</p>}
      </form>

      <div ref={resultsRef} className="results-anchor">
        {results && results.length === 0 && (
          <div className="empty">
            <b>{t("কোনো ভোটার পাওয়া যায়নি", "No voter found")}</b>
            <p>{t("বানান একটু বদলে বা নামের একটা অংশ (যেমন শুধু “করিম”) দিয়ে আবার চেষ্টা করুন।", "Try a different spelling or part of the name (such as only “করিম”), in Bangla.")}</p>
          </div>
        )}
        {results && results.length > 1 && !selected && (
          <div className="results">
            <p className="results-title">
              <b>{t(`${n(results.length)} জন`, n(results.length))}</b> {t("পাওয়া গেছে", "found")}{results.length === 10 ? t(" · আরও নির্দিষ্ট করতে জন্মতারিখ দিন", " · add the date of birth to narrow it down") : ""}
            </p>
            {results.map((v) => (
              <button key={v.gender + (v.area_no ?? "") + v.sl} className="result-item" onClick={() => setSelected(v)}>
                <span className={`avatar ${v.gender}`}>{v.name.replace(/^(মোঃ|মোসাঃ|মোছাঃ|মোসাম্মৎ|মোছাম্মৎ)\s*/, "").charAt(0)}</span>
                <span className="ri-text">
                  <b>{v.name}</b>
                  <span>{t("পিতা", "Father")}: {v.father}</span>
                  <span>{t("জন্ম", "Born")}: {n(bnDate(v.dob))} · {t("সিরিয়াল", "Serial")} {n(v.sl)}</span>
                  {v.area && <span>{t("ভোটার এলাকা", "Voter area")}: {v.area}</span>}
                </span>
                <ChevronRight size={20} className="ri-arrow" />
              </button>
            ))}
          </div>
        )}
        {selected && (
          <div className="selected">
            {results && results.length > 1 && (
              <button className="btn-back" onClick={() => setSelected(null)}><ArrowLeft size={18} /> {t("তালিকায় ফিরে যান", "Back to the list")}</button>
            )}
            <TokenCard voter={selected} s={s} />
          </div>
        )}
      </div>
    </div>
  );
}
