import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { getSettings } from "@/lib/settings";
import { normalizeBdPhone } from "@/lib/sms";

export const dynamic = "force-dynamic";

// SMS কোম্পানি: Alpha SMS (sms.net.bd)। কী শুধু Vercel-এর Environment Variables-এ থাকে।
const API = "https://api.sms.net.bd/sendsms";

const ERR: Record<string, string> = {
  phone_limit: "এই নম্বরে আজ আর SMS পাঠানো যাবে না। কাল আবার চেষ্টা করুন।",
  ip_limit: "আজ এখান থেকে অনেকবার SMS পাঠানো হয়েছে। কাল আবার চেষ্টা করুন।",
  daily_limit: "আজকের SMS সীমা শেষ। কাল আবার চেষ্টা করুন।",
  forbidden: "SMS সেবা এখনো ঠিকমতো চালু হয়নি।",
};

export async function POST(req: Request) {
  const apiKey = process.env.SMS_API_KEY;
  const secret = process.env.SMS_LOG_SECRET;
  if (!apiKey || !secret || !supabase) return NextResponse.json({ error: "SMS সেবা এখনো চালু হয়নি।" }, { status: 503 });

  const s = await getSettings();
  if (!s.smsEnabled || !s.slipEnabled) return NextResponse.json({ error: "SMS সেবা এখন বন্ধ আছে।" }, { status: 403 });

  let body: { voter_no?: string; phone?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "ভুল অনুরোধ।" }, { status: 400 }); }
  const phone = normalizeBdPhone(String(body.phone ?? ""));
  if (!phone) return NextResponse.json({ error: "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)।" }, { status: 400 });
  const voterNo = String(body.voter_no ?? "").slice(0, 30);

  // স্লিপের তথ্য সার্ভারেই আবার খুঁজে নিই, যাতে কেউ নিজের লেখা পাঠাতে না পারে
  const { data, error } = await supabase.rpc("search_voters", { p_name: null, p_dob: null, p_voter_no: voterNo });
  const v = !error && Array.isArray(data) && data.length === 1 ? data[0] : null;
  if (!v) return NextResponse.json({ error: "ভোটার খুঁজে পাওয়া যায়নি।" }, { status: 404 });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const daily = Number(process.env.SMS_DAILY_LIMIT ?? 300) || 300;
  const r = await supabase.rpc("sms_reserve", { p_secret: secret, p_phone: phone, p_ip: ip, p_voter_no: v.voter_no, p_daily: daily });
  if (r.error) return NextResponse.json({ error: "SMS সেবা এখনো ঠিকমতো চালু হয়নি (07_sms.sql)।" }, { status: 503 });
  if (r.data !== "ok") return NextResponse.json({ error: ERR[r.data as string] ?? "SMS পাঠানো যায়নি।" }, { status: 429 });

  const gender = v.gender === "female" ? "মহিলা" : "পুরুষ";
  const hasMarka = s.marka && s.marka !== "মার্কার নাম";
  const msg = [
    "ভোটার স্লিপ",
    `নাম: ${v.name}`,
    `সিরিয়াল: ${v.sl} (${gender})`,
    `কেন্দ্র: ${s.pollingCenter}`,
    hasMarka ? `${s.marka} মার্কায় ভোট দিন - ${s.name}` : `${s.name}-কে ভোট দিন`,
  ].join("\n");

  const form = new URLSearchParams({ api_key: apiKey, msg, to: phone });
  if (process.env.SMS_SENDER_ID) form.set("sender_id", process.env.SMS_SENDER_ID);
  try {
    const res = await fetch(process.env.SMS_API_URL || API, { method: "POST", body: form, cache: "no-store" });
    const j = (await res.json().catch(() => null)) as { error?: number; msg?: string } | null;
    if (!j || j.error !== 0) {
      console.error("sms send failed", j);
      return NextResponse.json({ error: j?.error === 417 ? "SMS ব্যালেন্স শেষ। পরে চেষ্টা করুন।" : "SMS পাঠানো যায়নি। পরে চেষ্টা করুন।" }, { status: 502 });
    }
  } catch {
    return NextResponse.json({ error: "SMS পাঠানো যায়নি। পরে চেষ্টা করুন।" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
