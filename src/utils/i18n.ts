import { toArabicDigits } from './digits';

export function isArabicLocale(): boolean {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale || '';
    return locale.toLowerCase().startsWith('ar');
  } catch {
    return false;
  }
}

export const strings = {
  en: {
    surahsTab: 'Surahs',
    juzTab: 'Juz',
    theHolyQuran: 'The Holy Quran',
    quranKareemAr: 'القرآن الكريم',
    meccan: 'Meccan',
    medinan: 'Medinan',
    verses: (count: number) => `${count} verses`,
    juzTitle: (n: number) => `Juz ${n}`,
    startsAt: (surah: string, ayah: number | string) => `Starts at ${surah} ${ayah}`,
    about: 'About',
    close: 'Close',
    freeNoAds: 'Free. No ads. No tracking. Works fully offline.',
    version: 'Version',
    quranTextCredits: 'Quran text: Tanzil / Al-Quran Cloud (Uthmani text)',
  },
  ar: {
    surahsTab: 'السور',
    juzTab: 'الأجزاء',
    theHolyQuran: 'القرآن الكريم',
    quranKareemAr: 'القرآن الكريم',
    meccan: 'مكية',
    medinan: 'مدنية',
    verses: (count: number) => `${toArabicDigits(count)} آيات`,
    juzTitle: (n: number) => `الجزء ${toArabicDigits(n)}`,
    startsAt: (surah: string, ayah: number | string) => `يبدأ من ${surah} ${toArabicDigits(ayah)}`,
    about: 'حول التطبيق',
    close: 'إغلاق',
    freeNoAds: 'تطبيق مجاني لوجه الله تعالى. بدون إعلانات. بدون تتبع. يعمل بالكامل دون إنترنت.',
    version: 'الإصدار',
    quranTextCredits: 'النص القرآني: مصحف المدينة النبوية بالرسم العثماني (تنزيل / Al-Quran Cloud)',
  },
};

export function getStrings() {
  return isArabicLocale() ? strings.ar : strings.en;
}
