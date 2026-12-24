import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

// শুধু অ্যাডমিন: SMS ব্যালেন্স আর আজ কতটা গেছে
export async function GET(req: Request) {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!url || !key || !token) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const sb = createClient(url, key, { auth: { persistSession: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data: ok } = await sb.rpc("is_admin");
  if (!ok) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const configured = !!(process.env.SMS_API_KEY && process.env.SMS_LOG_SECRET);
  let balance: string | null = null;
  if (process.env.SMS_API_KEY) {
    try {
      const r = await fetch(`https://api.sms.net.bd/user/balance/?api_key=${encodeURIComponent(process.env.SMS_API_KEY)}`, { cache: "no-store" });
      const j = (await r.json()) as { error?: number; data?: { balance?: string } };
      if (j.error === 0) balance = j.data?.balance ?? null;
    } catch { /* ব্যালেন্স আনা যায়নি */ }
  }
  // বাংলাদেশ সময়ের আজকের শুরু
  const off = 6 * 3600e3;
  const start = new Date(Math.floor((Date.now() + off) / 86400e3) * 86400e3 - off).toISOString();
  const { count } = await sb.from("sms_log").select("id", { count: "exact", head: true }).gte("created_at", start);
  return NextResponse.json({ configured, balance, today: count ?? null });
}
