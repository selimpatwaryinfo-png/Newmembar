const BN = "০১২৩৪৫৬৭৮৯";
export const toBn = (s: string | number) => String(s).replace(/[0-9]/g, (d) => BN[Number(d)]);
export const toEn = (s: string) => s.replace(/[০-৯]/g, (d) => String(BN.indexOf(d)));
export function bnDate(iso: string | null) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return toBn(`${d}/${m}/${y}`);
}
export const areaLabel = (v: { area?: string | null; area_no?: string | null }) =>
  v.area ? (v.area_no ? `${v.area} (${v.area_no})` : v.area) : "";
export type Voter = {
  gender: "male" | "female";
  sl: string;
  status: string;
  name: string;
  voter_no: string | null;
  father: string | null;
  mother: string | null;
  dob: string | null;
  address: string | null;
  // একই ওয়ার্ডে একাধিক ভোটার এলাকা থাকলে সিরিয়াল এলাকাভেদে আবার ১ থেকে শুরু হয়
  area?: string | null;
  area_no?: string | null;
};
