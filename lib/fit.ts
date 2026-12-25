// লেখার আনুমানিক চওড়া (em): globals.css এটা দিয়ে ফন্ট ছোট করে লেখা এক লাইনে রাখে
export function textEm(text: string) {
  let w = 0;
  for (const c of text.normalize("NFD")) {
    if (c === "\u09cd") w -= 0.08; // হসন্ত: যুক্তাক্ষর
    else if (c === "\u0983") w += 0.55; // বিসর্গ
    else if (/\p{Mn}/u.test(c)) w += 0;
    else if (/\p{Mc}/u.test(c)) w += 0.36;
    else if (/\s/.test(c)) w += 0.26;
    else if (/[.,'’]/.test(c)) w += 0.28;
    else if (/[A-Z]/.test(c)) w += 0.76;
    else if (/[a-z]/.test(c)) w += 0.61;
    else if (/\p{N}/u.test(c)) w += 0.6;
    else w += 0.62;
  }
  return Math.max(1, Math.round(w * 100) / 100);
}
