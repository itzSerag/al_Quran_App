const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicDigits(num: number | string): string {
  const str = String(num);
  return str.replace(/[0-9]/g, (digit) => ARABIC_INDIC_DIGITS[Number(digit)]);
}

export function toLatinDigits(str: string): string {
  return str.replace(/[٠-٩]/g, (char) => {
    const idx = ARABIC_INDIC_DIGITS.indexOf(char);
    return idx !== -1 ? String(idx) : char;
  });
}
