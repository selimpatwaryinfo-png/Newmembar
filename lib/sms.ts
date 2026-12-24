// বাংলাদেশি মোবাইল নম্বর যাচাই করে 8801XXXXXXXXX বানায়
export function normalizeBdPhone(input: string): string | null {
  const en = input.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).replace(/[\s-]/g, "");
  const m = en.match(/^(?:\+?88)?(01[3-9]\d{8})$/);
  return m ? "88" + m[1] : null;
}
