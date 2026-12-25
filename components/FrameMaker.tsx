"use client";
import { useEffect, useRef, useState } from "react";
import { Download, Share, Upload } from "./Icons";

import { framesFor, SIZE } from "@/lib/frames";
import { useLang } from "./LangProvider";

const clamp = (v: number) => Math.max(-500, Math.min(500, v));

function loadImage(src: string, cors = false): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    if (cors) img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

export default function FrameMaker({ marka, markaImage, name, ward, union, candidatePhoto, electionDate, pollingCenter }: { marka: string; markaImage: string; name: string; ward: string; union: string; candidatePhoto: string; electionDate: string; pollingCenter: string }) {
  const { t, n } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const drag = useRef<{ id: number; x: number; y: number; ox: number; oy: number } | null>(null);
  const FRAMES = framesFor(marka);
  const [design, setDesign] = useState(FRAMES[0].id);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo, zoom, design, off]);

  async function draw() {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const display = getComputedStyle(document.body).getPropertyValue("--font-display") || "sans-serif";
    const body = getComputedStyle(document.body).getPropertyValue("--font-body") || "sans-serif";
    await document.fonts.ready;
    const [markaImg, candImg] = await Promise.all([loadImage(markaImage, true).catch(() => null), loadImage(candidatePhoto, true).catch(() => null)]);
    ctx.clearRect(0, 0, SIZE, SIZE);
    const d = FRAMES.find((f) => f.id === design) ?? FRAMES[0];
    d.draw(ctx, { photo, zoom, offX: off.x, offY: off.y, marka, markaImg, candImg, name, ward, union, display, body, electionDate, pollingCenter });
  }

  async function onFile(f: File) {
    setErr("");
    try {
      const url = URL.createObjectURL(f);
      setPhoto(await loadImage(url));
      setZoom(1);
      setOff({ x: 0, y: 0 });
    } catch {
      setErr(t("ছবিটা খোলা যায়নি, অন্য ছবি দিন।", "The photo could not be opened. Try another one."));
    }
  }

  async function getBlob(): Promise<Blob | null> {
    await draw();
    return new Promise((res) => canvasRef.current!.toBlob((b) => res(b), "image/png"));
  }

  async function download() {
    setBusy(true);
    const b = await getBlob();
    setBusy(false);
    if (!b) return setErr(t("ছবি তৈরি করা যায়নি।", "The image could not be created."));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = "profile-frame.png";
    a.click();
  }

  async function share() {
    setBusy(true);
    try {
      const b = await getBlob();
      if (!b) return setErr(t("ছবি তৈরি করা যায়নি।", "The image could not be created."));
      const file = new File([b], "profile-frame.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: design === "support" ? `আমি ${name}কে সমর্থন করি` : `আমি ভোট দেব ${marka} মার্কায়` });
      else { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = file.name; a.click(); }
    } catch { /* বাতিল */ } finally { setBusy(false); }
  }

  return (
    <div className="frame-maker">
      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        className={`frame-canvas sq${photo ? " draggable" : ""}`}
        onPointerDown={(e) => {
          if (!photo) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: off.x, oy: off.y };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const k = SIZE / e.currentTarget.getBoundingClientRect().width;
          setOff({ x: clamp(d.ox + (e.clientX - d.x) * k), y: clamp(d.oy + (e.clientY - d.y) * k) });
        }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
      />
      {FRAMES.length > 1 && <div className="frame-designs" role="tablist" aria-label={t("ফ্রেমের ডিজাইন", "Frame design")}>
        {FRAMES.map((f, i) => (
          <button key={f.id} type="button" role="tab" aria-selected={design === f.id} className={design === f.id ? "on" : ""} onClick={() => setDesign(f.id)}>
            <i>{n(i + 1)}</i>{t(f.label, f.labelEn)}
          </button>
        ))}
      </div>}
      <label className="btn-soft file-pick">
        <Upload size={20} /> {photo ? t("অন্য ছবি বাছাই করুন", "Choose another photo") : t("আপনার ছবি বাছাই করুন", "Choose your photo")}
        <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      </label>
      {photo && (
        <div className="frame-adjust">
          <p className="frame-tip">{t("ছবিতে আঙুল রেখে টেনে উপর-নিচ বা ডানে-বামে সরাতে পারবেন।", "Drag the photo with your finger to move it.")}</p>
          <label className="zoom">
            <span>{t("বড়/ছোট", "Zoom")}</span>
            <input type="range" min={1} max={2.5} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
          </label>
          <label className="zoom">
            <span>{t("উপর/নিচ", "Up/down")}</span>
            <input type="range" min={-500} max={500} step={2} value={off.y} onChange={(e) => setOff((o) => ({ ...o, y: Number(e.target.value) }))} />
          </label>
          <label className="zoom">
            <span>{t("ডান/বাম", "Left/right")}</span>
            <input type="range" min={-500} max={500} step={2} value={off.x} onChange={(e) => setOff((o) => ({ ...o, x: Number(e.target.value) }))} />
          </label>
          <button type="button" className="btn-link frame-reset" onClick={() => { setZoom(1); setOff({ x: 0, y: 0 }); }}>{t("আগের মতো করুন", "Reset")}</button>
        </div>
      )}
      {err && <p className="alert">{err}</p>}
      <div className="token-actions">
        <button className="btn-primary" onClick={share} disabled={busy || !photo}><Share size={20} /> {t("শেয়ার করুন", "Share")}</button>
        <button className="btn-soft" onClick={download} disabled={busy || !photo}><Download size={20} /> {t("ডাউনলোড", "Download")}</button>
      </div>
      <p className="hint">{t("আপনার ছবি কোথাও আপলোড হয় না, শুধু আপনার ফোনেই ফ্রেম তৈরি হয়।", "Your photo is not uploaded anywhere; the frame is made on your phone.")}</p>
    </div>
  );
}
