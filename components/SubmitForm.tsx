"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { shrinkImage } from "@/lib/image";
import { Camera, Check, Image as ImageIcon, X } from "./Icons";
import { useLang } from "./LangProvider";

const shrink = (f: File) => shrinkImage(f, 1400, "image/jpeg", 0.82);

type Field = { key: string; label: string; placeholder?: string; type?: "text" | "tel" | "textarea"; required?: boolean; max: number };

export default function SubmitForm({ table, fields, submitLabel, successText, photos: allowPhotos = false }: { table: "volunteers" | "requests"; fields: Field[]; submitLabel: string; successText: string; photos?: boolean }) {
  const { t } = useLang();
  const [files, setFiles] = useState<{ blob: Blob; url: string }[]>([]);
  const [photoBusy, setPhotoBusy] = useState(false);

  async function addPhotos(list: FileList | null) {
    if (!list) return;
    setErr("");
    setPhotoBusy(true);
    try {
      const next = [...files];
      for (const f of Array.from(list)) {
        if (next.length >= 3) { setErr(t("সর্বোচ্চ ৩টা ছবি দেওয়া যাবে।", "You can add up to 3 photos.")); break; }
        const blob = await shrink(f);
        next.push({ blob, url: URL.createObjectURL(blob) });
      }
      setFiles(next);
    } catch {
      setErr(t("ছবিটা খোলা যায়নি। JPG বা PNG ছবি দিন (ফোনের ক্যামেরা সেটিং-এ \"Most Compatible\" রাখলে ভালো)।", "The photo could not be opened. Please use a JPG or PNG."));
    } finally {
      setPhotoBusy(false);
    }
  }
  const [values, setValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    for (const f of fields) {
      const v = (values[f.key] ?? "").trim();
      if (f.required && v.length < 2) return setErr(t(`${f.label} লিখুন।`, `Please fill in: ${f.label}.`));
    }
    if (!supabase) return setErr(t("ডাটাবেস এখনো যুক্ত হয়নি।", "The database is not connected yet."));
    const row: Record<string, string | string[] | null> = {};
    for (const f of fields) row[f.key] = (values[f.key] ?? "").trim() || null;
    setBusy(true);
    if (allowPhotos && files.length) {
      const paths: string[] = [];
      for (const f of files) {
        const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.jpg`;
        const up = await supabase.storage.from("requests").upload(path, f.blob, { contentType: "image/jpeg" });
        if (up.error) { setBusy(false); return setErr(t("ছবি আপলোড করা যায়নি। ছবি ছাড়া জমা দিতে ছবিগুলো সরিয়ে দিন।", "The photos could not be uploaded. Remove them to submit without photos.")); }
        paths.push(path);
      }
      (row as Record<string, unknown>).photos = paths;
    }
    const { error } = await supabase.from(table).insert(row);
    setBusy(false);
    if (error) return setErr(t("জমা দেওয়া যায়নি। সব ঘর ঠিকমতো পূরণ করে আবার চেষ্টা করুন।", "It could not be submitted. Check every field and try again."));
    setDone(true);
  }

  if (done)
    return (
      <div className="success">
        <span className="success-ic"><Check size={30} /></span>
        <b>{t("ধন্যবাদ!", "Thank you!")}</b>
        <p>{successText}</p>
        <button className="btn-soft" onClick={() => { setDone(false); setValues({}); setFiles([]); }}>{t("আরেকটা জমা দিন", "Submit another")}</button>
      </div>
    );

  return (
    <form className="search-form" onSubmit={submit}>
      {fields.map((f) => (
        <label key={f.key} className="field">
          <span className="field-label">{f.label}{f.required && <em className="req">*</em>}</span>
          {f.type === "textarea" ? (
            <textarea rows={5} maxLength={f.max} placeholder={f.placeholder} value={values[f.key] ?? ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
          ) : (
            <input type={f.type ?? "text"} inputMode={f.type === "tel" ? "tel" : undefined} maxLength={f.max} placeholder={f.placeholder} value={values[f.key] ?? ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
          )}
        </label>
      ))}
      {allowPhotos && (
        <div className="field">
          <span className="field-label">{t("সমস্যার স্থানের ছবি (ঐচ্ছিক, সর্বোচ্চ ৩টা)", "Photos of the place (optional, up to 3)")}</span>
          {files.length > 0 && (
            <div className="photo-row">
              {files.map((f, i) => (
                <div key={f.url} className="photo-thumb">
                  <img src={f.url} alt="" />
                  <button type="button" aria-label={t("ছবি সরান", "Remove photo")} onClick={() => setFiles(files.filter((_, j) => j !== i))}><X size={14} /></button>
                </div>
              ))}
            </div>
          )}
          {files.length < 3 && (
            <div className="photo-btns">
              <label className="btn-soft">
                <Camera size={20} /> {t("ছবি তুলুন", "Take photo")}
                <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
              </label>
              <label className="btn-soft">
                <ImageIcon size={20} /> {t("গ্যালারি", "Gallery")}
                <input type="file" accept="image/*" multiple hidden onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
              </label>
            </div>
          )}
          {photoBusy && <p className="hint">{t("ছবি প্রস্তুত হচ্ছে...", "Preparing the photo...")}</p>}
        </div>
      )}
      <button className="btn-primary" disabled={busy || photoBusy}>{busy ? <span className="spinner" /> : <Check size={20} />} {busy ? t("জমা হচ্ছে...", "Submitting...") : submitLabel}</button>
      {err && <p className="alert">{err}</p>}
    </form>
  );
}
