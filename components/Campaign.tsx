// নির্বাচনী আমেজের আঁকা অংশগুলো: ঝালর, পতাকা, মিছিল
const W = 1440;
const BUNTING = ["#ffd21f", "#ffffff", "#0b8a54", "#ff9f1c", "#ffffff", "#1fa2e0"];

// উপরে ঝোলানো রঙিন ঝালর
export function Bunting({ colors = BUNTING }: { colors?: string[] }) {
  const sag = 46, drop = 34, spans = 4, per = 9, len = W / spans;
  const y = (t: number) => 4 + sag * 4 * t * (1 - t);
  const tri: React.ReactNode[] = [];
  for (let s = 0; s < spans; s++) for (let i = 0; i < per; i++) {
    const a = (i + 0.08) / per, b = (i + 0.92) / per, x1 = (s + a) * len, x2 = (s + b) * len;
    tri.push(<path key={`${s}-${i}`} d={`M${x1.toFixed(1)} ${y(a).toFixed(1)}L${x2.toFixed(1)} ${y(b).toFixed(1)}L${((x1 + x2) / 2).toFixed(1)} ${(y((a + b) / 2) + drop).toFixed(1)}Z`} fill={colors[(s * per + i) % colors.length]} />);
  }
  const rope = Array.from({ length: spans }, (_, s) => `M${s * len} 4Q${(s + 0.5) * len} ${4 + sag * 2} ${(s + 1) * len} 4`).join("");
  return <svg className="cv-bunting" viewBox={`0 0 ${W} ${sag + drop + 10}`} aria-hidden>{tri}<path d={rope} fill="none" stroke="rgba(0,0,0,.45)" strokeWidth="2.5" /></svg>;
}

export function Flag({ className = "" }: { className?: string }) {
  return (
    <svg className={`cv-flag ${className}`} viewBox="0 0 170 260" aria-hidden>
      <rect x="6" y="4" width="7" height="256" rx="3" fill="#7a4a1e" />
      <path d="M13 12C50 -6 84 34 120 20C138 13 152 12 164 18V108C150 100 136 102 120 109C84 124 50 84 13 102Z" fill="#006a4e" />
      <path d="M48 6C74 8 96 32 120 20V109C96 118 74 98 48 94Z" fill="#000" opacity=".1" />
      <ellipse cx="80" cy="61" rx="28" ry="29" fill="#f42a41" />
    </svg>
  );
}

// মিছিল: মাথা, হাত, পতাকা আর মার্কার প্ল্যাকার্ড
export function Crowd({ marka }: { marka: string }) {
  const person = (x: number, y: number, s: number, f: string, arm: number, k: string) => (
    <g key={k} transform={`translate(${x} ${y}) scale(${s})`} fill={f}>
      <circle cx="0" cy="0" r="19" /><path d="M-38 110V56C-38 32 -22 24 0 24S38 32 38 56V110Z" />
      {arm === 1 && <path d="M24 44L46 -8" stroke={f} strokeWidth="15" strokeLinecap="round" />}
      {arm === 2 && <path d="M-24 44L-46 -8" stroke={f} strokeWidth="15" strokeLinecap="round" />}
    </g>
  );
  const row = (n: number, y: number, s: number, f: string, seed: number) => Array.from({ length: n }, (_, i) => person((i + 0.5) * (W / n) + ((i * 37 + seed) % 23) - 11, y + ((i * 53 + seed) % 26), s, f, (i + seed) % 3, `${seed}-${i}`));
  const flags = [90, 420, 1010, 1340], cards = [250, 610, 830, 1180];
  return (
    <svg className="cv-crowd" viewBox={`0 0 ${W} 250`} preserveAspectRatio="xMidYMax slice" aria-hidden>
      {flags.map((x) => <g key={x} transform={`translate(${x} 18)`}><rect x="0" y="0" width="5" height="180" fill="#6b3f18" /><path d="M5 4C28 -6 46 14 76 4V50C46 60 28 40 5 50Z" fill="#006a4e" /><circle cx="38" cy="27" r="13" fill="#f42a41" /></g>)}
      {row(20, 128, 0.86, "var(--crowd-b)", 5)}
      {cards.map((x, i) => <g key={x} transform={`translate(${x} ${22 + (i % 2) * 14}) rotate(${i % 2 ? 4 : -5})`}><rect x="-3" y="70" width="6" height="120" fill="#6b3f18" /><rect x="-42" y="-8" width="84" height="84" rx="4" fill="#fff" stroke="#c4161c" strokeWidth="5" /><image href={marka} x="-34" y="0" width="68" height="68" /></g>)}
      {row(16, 172, 1, "var(--crowd-f)", 11)}
    </svg>
  );
}
