import { toArabicDigits, toLatinDigits } from '../src/utils/digits';

describe('digits utils', () => {
  it('converts Latin digits to Arabic-Indic digits', () => {
    expect(toArabicDigits(0)).toBe('٠');
    expect(toArabicDigits(1)).toBe('١');
    expect(toArabicDigits(1234567890)).toBe('١٢٣٤٥٦٧٨٩٠');
    expect(toArabicDigits('Surah 114, Ayah 6')).toBe('Surah ١١٤, Ayah ٦');
  });

  it('converts Arabic-Indic digits back to Latin digits', () => {
    expect(toLatinDigits('٠')).toBe('0');
    expect(toLatinDigits('١')).toBe('1');
    expect(toLatinDigits('١٢٣٤٥٦٧٨٩٠')).toBe('1234567890');
    expect(toLatinDigits('الجزء ٣٠')).toBe('الجزء 30');
  });
});
