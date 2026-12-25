import type { T } from "./i18n";

// মার্কা (প্রতীক) এখনো ঠিক না হলে marka খালি থাকে; তখন সব জায়গায় মার্কার বদলে এই লেখাগুলো আসে
export const markaLabel = (t: T, marka: string, other: string) =>
  marka ? t(`${marka} মার্কা`, `Symbol: ${marka}`) : other;

export const voteLine = (t: T, marka: string, name: string) =>
  marka ? t(`${marka} মার্কায় ভোট দিন`, `Vote for ${marka}`) : t(`${name}-কে ভোট দিন`, `Vote for ${name}`);

export const voteAndName = (t: T, marka: string, name: string) =>
  marka ? `${voteLine(t, marka, name)} — ${name}` : voteLine(t, marka, name);
