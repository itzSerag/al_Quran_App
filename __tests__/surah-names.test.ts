import navigation from '../src/constants/navigation.json';
import reference from '../data/reference/surah-names-quran-com.json';

// Common transliteration alternatives used by this app. These do not change
// the Arabic name. Keep this list explicit so other mismatches fail review.
const englishVariants: Record<number, string> = {
  20: 'Ta-Ha', 21: 'Al-Anbiya', 61: 'As-Saff', 93: 'Ad-Duha',
};

describe('surah display names', () => {
  it('matches all 114 Arabic names against a separately retrieved reference', () => {
    expect(reference.chapters).toHaveLength(114);
    expect(navigation.surahs.map(({ id, nameAr }) => ({ id, nameAr }))).toEqual(
      reference.chapters.map(({ id, name_arabic }) => ({ id, nameAr: name_arabic })),
    );
  });

  it('preserves the maddah and word separation in آل عمران', () => {
    expect(navigation.surahs[2]).toMatchObject({ id: 3, nameAr: '\u0622\u0644 \u0639\u0645\u0631\u0627\u0646' });
  });

  it('checks every English label with explicit transliteration alternatives', () => {
    expect(navigation.surahs.map(({ id, nameEn }) => ({ id, nameEn }))).toEqual(
      reference.chapters.map(({ id, name_simple }) => ({ id, nameEn: englishVariants[id] ?? name_simple })),
    );
  });
});
