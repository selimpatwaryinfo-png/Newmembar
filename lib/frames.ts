// প্রোফাইল ফ্রেমের ডিজাইন (১০৮০×১০৮০ ক্যানভাসে আঁকা)
export const SIZE = 1080;

export type FrameOpts = {
  photo: HTMLImageElement | null;
  zoom: number;
  offX?: number;
  offY?: number;
  marka: string;
  markaImg: HTMLImageElement | null;
  candImg: HTMLImageElement | null;
  name: string;
  ward: string;
  display: string;
  body: string;
  electionDate: string;
  pollingCenter: string;
  union: string;
};

export type FrameDesign = { id: string; label: string; labelEn: string; draw: (ctx: CanvasRenderingContext2D, o: FrameOpts) => void };

const GREEN = "#006a4e";
const GREEN_D = "#023d2c";
const RED = "#e0262f";
const GOLD = "#fbbf24";

function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number, zoom = 1, focusY = 0.4) {
  const s = Math.max(w / img.width, h / img.height) * zoom;
  const dw = img.width * s, dh = img.height * s;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) * focusY, dw, dh);
}

function placeholder(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = "#cbd5e1";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#94a3b8";
  const cx = x + w / 2, cy = y + h / 2;
  const u = Math.min(w, h);
  ctx.beginPath(); ctx.arc(cx, cy - u * 0.1, u * 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, cy + u * 0.3, u * 0.3, u * 0.22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function photoRect(ctx: CanvasRenderingContext2D, o: FrameOpts, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (o.photo) cover(ctx, o.photo, x, y, w, h, o.zoom);
  else placeholder(ctx, x, y, w, h);
  ctx.restore();
}

function markaBadge(ctx: CanvasRenderingContext2D, o: FrameOpts, cx: number, cy: number, r: number, ring = GOLD, ringW = 12) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.3)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = ringW; ctx.strokeStyle = ring; ctx.stroke();
  if (o.markaImg) {
    const m = o.markaImg;
    const s = Math.min((r * 1.45) / m.width, (r * 1.45) / m.height);
    ctx.drawImage(m, cx - (m.width * s) / 2, cy - (m.height * s) / 2, m.width * s, m.height * s);
  }
  ctx.restore();
}

function text(ctx: CanvasRenderingContext2D, t: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = "center", maxW?: number) {
  ctx.font = font;
  ctx.fillStyle = color;
  put(ctx, t, x, y, align, maxW);
}

// কিছু iPhone-এ canvas-এর textAlign = "center" কাজ করে না, লেখা ডানে সরে যায়।
// তাই মাপ নিয়ে বাঁ দিকের শুরুর জায়গা নিজেরাই হিসাব করি, বেশি চওড়া হলে চেপে দিই।
function put(ctx: CanvasRenderingContext2D, t: string, x: number, y: number, align: CanvasTextAlign = "center", maxW?: number, stroke = false) {
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const w = ctx.measureText(t).width;
  const k = maxW && w > maxW ? maxW / w : 1;
  ctx.save();
  ctx.translate(align === "center" ? x - (w * k) / 2 : x, y);
  ctx.scale(k, 1);
  if (stroke) ctx.strokeText(t, 0, 0);
  else ctx.fillText(t, 0, 0);
  ctx.restore();
}

const BN = "০১২৩৪৫৬৭৮৯";
const bnNum = (n: number | string) => String(n).replace(/[0-9]/g, (d) => BN[+d]);
const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

function wrapLines(ctx: CanvasRenderingContext2D, t: string, maxW: number, maxLines = 2): string[] {
  const words = t.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? cur + " " + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) { const rest = lines.slice(maxLines - 1).join(" "); return [...lines.slice(0, maxLines - 1), rest]; }
  return lines;
}

// ৯) ক্যাম্পেইন: বড় সাদা বৃত্তে ছবি, নিচে তারিখ, "ভোট দিন" ব্যাজ আর মার্কা
function campaignDraw(ctx: CanvasRenderingContext2D, o: FrameOpts, support: boolean) {
  {
    // পটভূমি
    const bg = ctx.createLinearGradient(0, 0, 0, SIZE);
    bg.addColorStop(0, "#0b7a3b"); bg.addColorStop(0.5, "#05612f"); bg.addColorStop(1, "#0a7a3c");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, SIZE, SIZE);
    // পাশের হালকা পাহাড় (নিচে)
    ctx.fillStyle = "#12a04a";
    ctx.beginPath(); ctx.moveTo(0, 790); ctx.quadraticCurveTo(250, 700, 540, 720); ctx.quadraticCurveTo(830, 700, SIZE, 760); ctx.lineTo(SIZE, SIZE); ctx.lineTo(0, SIZE); ctx.closePath(); ctx.fill();
    const hill = ctx.createLinearGradient(0, 780, 0, SIZE);
    hill.addColorStop(0, "#0a7d3b"); hill.addColorStop(1, "#05612f");
    ctx.fillStyle = hill;
    ctx.beginPath(); ctx.moveTo(0, 805); ctx.quadraticCurveTo(250, 720, 540, 740); ctx.quadraticCurveTo(830, 720, SIZE, 775); ctx.lineTo(SIZE, SIZE); ctx.lineTo(0, SIZE); ctx.closePath(); ctx.fill();

    // বাঁ পাশে আবছা লেখা
    ctx.save();
    ctx.translate(30, 40); ctx.rotate(-0.04);
    for (const [i, w] of ["ভোট", "দিন", "ভোট", "দিন"].entries()) text(ctx, w, 0, 50 + i * 62, `800 70px ${o.display}`, "rgba(0,0,0,.13)", "left");
    ctx.restore();

    // উপরে ডানে পতাকা
    ctx.save();
    ctx.translate(SIZE - 10, -20); ctx.rotate(0.38);
    const fw = 380, fh = 240;
    ctx.beginPath();
    ctx.moveTo(-fw, 0);
    ctx.bezierCurveTo(-fw * 0.66, 30, -fw * 0.33, -30, 0, 0);
    ctx.lineTo(0, fh);
    ctx.bezierCurveTo(-fw * 0.33, fh - 30, -fw * 0.66, fh + 30, -fw, fh);
    ctx.closePath();
    ctx.save(); ctx.clip();
    ctx.fillStyle = "#006a4e"; ctx.fillRect(-fw, -40, fw, fh + 80);
    ctx.fillStyle = "#f42a41"; ctx.beginPath(); ctx.arc(-fw * 0.55, fh / 2, fh * 0.3, 0, Math.PI * 2); ctx.fill();
    const sh = ctx.createLinearGradient(-fw, 0, 0, 0);
    for (let i = 0; i <= 6; i++) sh.addColorStop(i / 6, i % 2 ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.22)");
    ctx.fillStyle = sh; ctx.fillRect(-fw, -40, fw, fh + 80);
    ctx.restore();
    ctx.restore();

    // বড় বৃত্ত: রিং + ছবি
    const cx = 540, cy = 485, r = 400;
    ctx.fillStyle = "#0b8f45";
    ctx.beginPath(); ctx.arc(cx, cy, r + 22, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = "#fff"; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    if (o.photo) cover(ctx, o.photo, cx - r + (o.offX ?? 0), cy - r + (o.offY ?? 0), r * 2, r * 2, o.zoom, 0.35);
    else placeholder(ctx, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();

    // বাঁয়ে: তারিখ ও কেন্দ্র
    ctx.fillStyle = "#0a6b34";
    ctx.beginPath(); ctx.arc(185, 790, 165, Math.PI, 0); ctx.lineTo(350, SIZE); ctx.lineTo(20, SIZE); ctx.closePath(); ctx.fill();
    ctx.fillStyle = hill; ctx.fillRect(0, 900, SIZE, SIZE - 900);
    const d = o.electionDate ? new Date(o.electionDate) : null;
    const ok = d && !isNaN(d.getTime());
    const day = ok ? bnNum(d!.getDate()) : "";
    const mon = ok ? BN_MONTHS[d!.getMonth()] : "";
    if (support) {
      const [num, rest] = o.ward.includes("নং") ? [o.ward.split("নং")[0].trim() + " নং", o.ward.split("নং")[1].trim()] : [o.ward, ""];
      ctx.font = `800 42px ${o.display}`;
      const dw = ctx.measureText(num).width + 26;
      ctx.font = `700 40px ${o.display}`;
      const mw = Math.min(150, ctx.measureText(rest).width);
      const x0 = 185 - (dw + (rest ? 10 + mw : 0)) / 2;
      ctx.fillStyle = "#e0262f";
      ctx.beginPath(); ctx.moveTo(x0, 712); ctx.lineTo(x0 + dw, 702); ctx.lineTo(x0 + dw, 764); ctx.lineTo(x0, 770); ctx.closePath(); ctx.fill();
      text(ctx, num, x0 + dw / 2, 738, `800 42px ${o.display}`, "#fff");
      if (rest) text(ctx, rest, x0 + dw + 10, 738, `700 40px ${o.display}`, "#fff", "left", 150);
    } else if (ok) {
      ctx.font = `800 46px ${o.display}`;
      const dw = ctx.measureText(day).width + 26;
      ctx.fillStyle = "#e0262f";
      ctx.font = `700 40px ${o.display}`;
      const mw = Math.min(170, ctx.measureText(mon).width);
      const x0 = 185 - (dw + 10 + mw) / 2;
      ctx.fillStyle = "#e0262f";
      ctx.beginPath(); ctx.moveTo(x0, 712); ctx.lineTo(x0 + dw, 702); ctx.lineTo(x0 + dw, 764); ctx.lineTo(x0, 770); ctx.closePath(); ctx.fill();
      text(ctx, day, x0 + dw / 2, 738, `800 46px ${o.display}`, "#fff");
      text(ctx, mon, x0 + dw + 10, 738, `700 40px ${o.display}`, "#fff", "left", 170);
    } else {
      text(ctx, "ভোটের দিন", 185, 738, `800 40px ${o.display}`, "#fff");
    }
    ctx.fillStyle = "#facc15"; ctx.fillRect(75, 788, 220, 5);
    ctx.font = `600 28px ${o.body}`;
    const pl = wrapLines(ctx, support ? o.union : o.pollingCenter || o.union, 230, 3);
    pl.forEach((l, i) => text(ctx, l, 185, 826 + i * 38, `600 28px ${o.body}`, "#fff", "center", 240));

    // মাঝখানে: "ভোট দিন" ব্যাজ
    const bx = 540, byy = 775, br = 200;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
    const bg2 = ctx.createLinearGradient(0, byy - br, 0, byy + br);
    bg2.addColorStop(0, "#f26522"); bg2.addColorStop(0.45, "#e52d27"); bg2.addColorStop(1, "#7f1416");
    ctx.fillStyle = bg2;
    ctx.beginPath(); ctx.arc(bx, byy, br, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // উপরের লাল ব্যান্ড
    ctx.save();
    ctx.beginPath(); ctx.arc(bx, byy, br, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = "#cf1f2a";
    ctx.beginPath(); ctx.moveTo(bx - 240, byy - 160); ctx.lineTo(bx + 240, byy - 160); ctx.lineTo(bx + 240, byy - 95); ctx.lineTo(bx - 240, byy - 95); ctx.closePath(); ctx.fill();
    ctx.restore();
    text(ctx, support ? "আমি" : "মেম্বার পদে", bx, byy - 127, `800 40px ${o.display}`, "#fff");
    // বড় লেখা (ছায়াসহ)
    const big = (t: string, y: number, size: number, col: string, maxW: number) => {
      ctx.save();
      ctx.font = `800 ${size}px ${o.display}`;
      ctx.fillStyle = "#5b0b0d";
      for (let k = 1; k <= 7; k++) put(ctx, t, bx + k, y + k, "center", maxW);
      ctx.lineWidth = 6; ctx.strokeStyle = "#5b0b0d"; put(ctx, t, bx, y, "center", maxW, true);
      ctx.fillStyle = col; put(ctx, t, bx, y, "center", maxW);
      ctx.restore();
    };
    if (support) {
      const parts = o.name.trim().split(/\s+/);
      const first = parts.length > 1 ? parts.slice(0, -1).join(" ") : "";
      const last = (parts.length > 1 ? parts[parts.length - 1] : o.name) + "কে";
      if (first) { big(first, byy - 40, 78, "#fff", 330); big(last, byy + 38, 66, "#fff", 340); }
      else big(last, byy, 74, "#fff", 340);
      big("সমর্থন করি", byy + 115, 54, "#ffe11a", 320);
    } else {
      big(`${o.marka}`, byy - 15, 100, "#fff", 330);
      big("মার্কায় ভোট দিন", byy + 72, 54, "#ffe11a", 340);
      if (ok) text(ctx, bnNum(d!.getFullYear()), bx, byy + 140, `800 40px ${o.display}`, "#fde7c8");
    }

    // ডানে: মার্কা (সমর্থন ফ্রেমে প্রার্থীর পুরো ছবি)
    if (support) {
      const img = o.candImg;
      const ar = img ? img.width / img.height : 0.8;
      let h = 250, w = h * ar;
      if (w > 220) { w = 220; h = w / ar; }
      const x = 870 - w / 2, y = 765 - h / 2;
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(x - 10, y - 10, w + 20, h + 20, 26); ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.clip();
      if (img) ctx.drawImage(img, x, y, w, h); else placeholder(ctx, x, y, w, h);
      ctx.restore();
    } else {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,.3)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(870, 760, 118, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      const glow = ctx.createRadialGradient(870, 760, 20, 870, 760, 100);
      glow.addColorStop(0, "#fffbea"); glow.addColorStop(1, "#eef3c6");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(870, 760, 100, 0, Math.PI * 2); ctx.fill();
      if (o.markaImg) {
        const m = o.markaImg; const sc = Math.min(140 / m.width, 140 / m.height);
        ctx.drawImage(m, 870 - (m.width * sc) / 2, 760 - (m.height * sc) / 2, m.width * sc, m.height * sc);
      }
    }

    // নিচে নাম
    text(ctx, support ? "সাধারণ সদস্য (মেম্বার) পদপ্রার্থী" : o.name, 540, 1000, `800 ${support ? 52 : 66}px ${o.display}`, "#fff", "center", 900);
    text(ctx, `${o.ward} · ${o.union}`, 540, 1050, `600 26px ${o.body}`, "#e7f5ec", "center", 900);
  }
}

const support: FrameDesign = { id: "support", label: "সমর্থন করি", labelEn: "I support", draw: (ctx, o) => campaignDraw(ctx, o, true) };
const campaign: FrameDesign = { id: "campaign", label: "মার্কায় ভোট দিন", labelEn: "Vote for symbol", draw: (ctx, o) => campaignDraw(ctx, o, false) };

// মার্কা ঠিক না হওয়া পর্যন্ত শুধু "সমর্থন করি" ফ্রেম দেখাই
export const framesFor = (marka: string) => (!marka || marka === "মার্কার নাম" ? [support] : [support, campaign]);
export const FRAMES: FrameDesign[] = [support, campaign];
