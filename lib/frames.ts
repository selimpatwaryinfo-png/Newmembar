// প্রোফাইল ফ্রেম "ব্যালট" (১০৮০×১০৮০ ক্যানভাসে আঁকা)
export const SIZE = 1080;

export type FrameOpts = {
  photo: HTMLImageElement | null;
  zoom: number;
  offX: number;
  offY: number;
  marka: string;
  markaImg: HTMLImageElement | null;
  candImg: HTMLImageElement | null;
  name: string;
  ward: string;
  display: string;
  electionDate: string;
};

const GREEN = "#007a4d", GOLD = "#ffd21f", CRIMSON = "#d4181f", LEMON = "#ffe14d", INK = "#1c1c1c";
const FLAGS = ["#ffd21f", "#ffffff", "#0b8a54", "#ff9f1c", "#ffffff", "#1fa2e0"];
const TAU = Math.PI * 2;

// মার্কা এখনো ঠিক হয়নি (অ্যাডমিনে বসানো হয়নি)?
export const hasMarka = (marka: string) => !!marka && marka !== "মার্কার নাম";

const BN = "০১২৩৪৫৬৭৮৯";
const bnNum = (n: number | string) => String(n).replace(/[0-9]/g, (d) => BN[+d]);
const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

const voteDay = (o: FrameOpts) => {
  const d = o.electionDate ? new Date(o.electionDate) : null;
  if (!d || isNaN(d.getTime())) return "";
  const bd = new Date(d.getTime() + 6 * 3600 * 1000); // বাংলাদেশ সময়
  return `${bnNum(bd.getUTCDate())} ${BN_MONTHS[bd.getUTCMonth()]}`;
};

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

function text(ctx: CanvasRenderingContext2D, t: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = "center", maxW?: number) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(t, x, y, maxW);
}

// জায়গায় না ধরলে অক্ষর ছোট করে
function fit(ctx: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, maxW: number, color: string, family: string, weight = 800) {
  ctx.font = `${weight} ${size}px ${family}`;
  const w = ctx.measureText(t).width;
  text(ctx, t, x, y, `${weight} ${w > maxW ? Math.floor((size * maxW) / w) : size}px ${family}`, color);
}

function contain(ctx: CanvasRenderingContext2D, m: HTMLImageElement, cx: number, cy: number, box: number) {
  const s = Math.min(box / m.width, box / m.height);
  ctx.drawImage(m, cx - (m.width * s) / 2, cy - (m.height * s) / 2, m.width * s, m.height * s);
}

// ঝালর: এক খুঁটি থেকে আরেক খুঁটি
function sagBunting(ctx: CanvasRenderingContext2D, x1: number, x2: number, y0: number, sag: number, n: number, drop: number) {
  const y = (t: number) => y0 + sag * 4 * t * (1 - t), x = (t: number) => x1 + (x2 - x1) * t;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
  for (let i = 0; i < n; i++) {
    const a = (i + 0.06) / n, b = (i + 0.94) / n, m = (i + 0.5) / n;
    ctx.fillStyle = FLAGS[i % FLAGS.length];
    ctx.beginPath(); ctx.moveTo(x(a), y(a)); ctx.lineTo(x(b), y(b)); ctx.lineTo(x(m), y(m) + drop); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(60,5,8,.8)"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x1, y0); ctx.quadraticCurveTo((x1 + x2) / 2, y0 + sag * 2, x2, y0); ctx.stroke();
}

// খালি জায়গায় একই ছবির ঝাপসা রূপ, যাতে ছবি সরালে সাদা ফাঁকা না থাকে
function blurredBack(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 16;
  cover(cv.getContext("2d")!, img, 0, 0, 16, 16);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(cv, 0, 0, SIZE, SIZE);
}

// ছবির নিচে সিল মারা ব্যালট পেপার। ফেসবুক গোল করে কাটে, তাই দরকারি সব লেখা মাঝের বৃত্তের ভেতরে।
export function drawFrame(ctx: CanvasRenderingContext2D, o: FrameOpts) {
  const named = hasMarka(o.marka);
  if (o.photo) {
    blurredBack(ctx, o.photo);
    cover(ctx, o.photo, o.offX, o.offY, SIZE, 900, o.zoom, 0.3);
  } else placeholder(ctx, 0, 0, SIZE, 860);
  // নিচের ঢেউ: সবুজ, সোনালি, লাল
  for (const [dy, c] of [[0, GREEN], [34, GOLD], [48, CRIMSON]] as [number, string][]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 640 + dy); ctx.bezierCurveTo(260, 780 + dy, 800, 800 + dy, SIZE, 600 + dy); ctx.lineTo(SIZE, SIZE); ctx.lineTo(0, SIZE); ctx.fill();
  }
  sagBunting(ctx, -40, 540, 40, 60, 8, 96); sagBunting(ctx, 540, 1120, 40, 60, 8, 96);
  const day = voteDay(o);
  // ব্যালট পেপার
  ctx.save();
  ctx.translate(540, 830); ctx.rotate(-0.045);
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = "#fffdf5"; ctx.fillRect(-385, -112, 770, 224); ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-371, -98, 742, 196);
  ctx.beginPath(); ctx.moveTo(-168, -98); ctx.lineTo(-168, 98); ctx.moveTo(176, -98); ctx.lineTo(176, 98); ctx.stroke();
  if (named && o.markaImg) contain(ctx, o.markaImg, -270, 0, 172);
  else if (o.candImg) { ctx.save(); ctx.beginPath(); ctx.rect(-369, -96, 199, 192); ctx.clip(); cover(ctx, o.candImg, -369, -96, 199, 192, 1, 0.2); ctx.restore(); }
  fit(ctx, o.name, 4, -52, 38, 316, INK, o.display, 700);
  fit(ctx, named ? o.marka : "সমর্থন করি", 4, 8, 64, 316, CRIMSON, o.display);
  fit(ctx, named ? "মার্কায় ভোট দিন" : o.ward, 4, 66, 36, 316, INK, o.display, 700);
  // টিক চিহ্নের সিল
  ctx.save(); ctx.translate(274, 0); ctx.rotate(-0.2); ctx.globalAlpha = 0.92;
  ctx.strokeStyle = GREEN; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(0, 0, 76, 0, TAU); ctx.stroke();
  ctx.lineWidth = 20; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-36, 4); ctx.lineTo(-8, 32); ctx.lineTo(42, -30); ctx.stroke();
  ctx.restore();
  ctx.restore();
  fit(ctx, day ? `ভোট ${day}` : o.ward, 540, 1000, 50, 460, LEMON, o.display);
}
