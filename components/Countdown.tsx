"use client";
import { useEffect, useState } from "react";
import { useLang } from "./LangProvider";

export default function Countdown({ target }: { target: string }) {
  const { t, n } = useLang();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = now === null ? 0 : new Date(target).getTime() - now;
  if (now !== null && diff <= 0) return <div className="countdown done">{t("আজ ভোট! আপনার ভোট দিতে ভুলবেন না", "Voting is today! Don't forget to cast your vote")}</div>;
  const s = Math.max(0, Math.floor(diff / 1000));
  const parts = [
    [Math.floor(s / 86400), t("দিন", "days")],
    [Math.floor((s % 86400) / 3600), t("ঘণ্টা", "hours")],
    [Math.floor((s % 3600) / 60), t("মিনিট", "minutes")],
    [s % 60, t("সেকেন্ড", "seconds")],
  ] as const;
  return (
    <div className="countdown">
      {parts.map(([v, l]) => (
        <div key={l} className="cd-box">
          <b>{now === null ? "--" : n(String(v).padStart(2, "0"))}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  );
}
