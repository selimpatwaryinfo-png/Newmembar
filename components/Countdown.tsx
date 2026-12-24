"use client";
import { useEffect, useState } from "react";
import { toBn } from "@/lib/bn";

export default function Countdown({ target }: { target: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = now === null ? 0 : new Date(target).getTime() - now;
  if (now !== null && diff <= 0) return <div className="countdown done">আজ ভোট! আপনার ভোট দিতে ভুলবেন না</div>;
  const s = Math.max(0, Math.floor(diff / 1000));
  const parts = [
    [Math.floor(s / 86400), "দিন"],
    [Math.floor((s % 86400) / 3600), "ঘণ্টা"],
    [Math.floor((s % 3600) / 60), "মিনিট"],
    [s % 60, "সেকেন্ড"],
  ] as const;
  return (
    <div className="countdown">
      {parts.map(([v, l]) => (
        <div key={l} className="cd-box">
          <b>{now === null ? "--" : toBn(String(v).padStart(2, "0"))}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  );
}
