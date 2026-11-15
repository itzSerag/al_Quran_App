import { buildReaderItems } from '../src/utils/reader-items';
import { Ayah, Surah } from '../src/db/types';

describe('reader-items builder', () => {
  const dummySurah1: Surah = {
    id: 1,
    name_ar: 'الفاتحة',
    name_en: 'Al-Fatihah',
    name_en_translation: 'The Opening',
    revelation_type: 'Meccan',
    ayah_count: 7,
  };

  const dummySurah2: Surah = {
    id: 2,
    name_ar: 'البقرة',
    name_en: 'Al-Baqarah',
    name_en_translation: 'The Cow',
    revelation_type: 'Medinan',
    ayah_count: 286,
  };

  const dummyAyah1_1: Ayah = {
    id: 1,
    surah_id: 1,
    number: 1,
    juz: 1,
    page: 1,
    text_ar: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    text_en: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
  };

  const dummyAyah1_2: Ayah = {
    id: 2,
    surah_id: 1,
    number: 2,
    juz: 1,
    page: 1,
    text_ar: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ',
    text_en: '[All] praise is [due] to Allah, Lord of the worlds -',
  };

  const dummyAyah2_1: Ayah = {
    id: 8,
    surah_id: 2,
    number: 1,
    juz: 1,
    page: 2,
    text_ar: 'الٓمٓ',
    text_en: 'Alif, Lam, Meem.',
  };

  it('builds items for surah mode with exactly one leading banner', () => {
    const items = buildReaderItems('surah', [dummySurah1], [dummyAyah1_1, dummyAyah1_2]);
    expect(items).toHaveLength(3);
    expect(items[0]).toEqual({ kind: 'banner', surah: dummySurah1 });
    expect(items[1]).toEqual({ kind: 'ayah', ayah: dummyAyah1_1 });
    expect(items[2]).toEqual({ kind: 'ayah', ayah: dummyAyah1_2 });
  });

  it('builds items for juz mode inserting banners only when ayah.number === 1', () => {
    const items = buildReaderItems(
      'juz',
      [dummySurah1, dummySurah2],
      [dummyAyah1_1, dummyAyah1_2, dummyAyah2_1]
    );

    // Ayah 1:1 triggers Surah 1 banner, then Ayah 1:1, Ayah 1:2
    // Ayah 2:1 triggers Surah 2 banner, then Ayah 2:1
    expect(items).toHaveLength(5);
    expect(items[0]).toEqual({ kind: 'banner', surah: dummySurah1 });
    expect(items[1]).toEqual({ kind: 'ayah', ayah: dummyAyah1_1 });
    expect(items[2]).toEqual({ kind: 'ayah', ayah: dummyAyah1_2 });
    expect(items[3]).toEqual({ kind: 'banner', surah: dummySurah2 });
    expect(items[4]).toEqual({ kind: 'ayah', ayah: dummyAyah2_1 });
  });

  it('does not insert banner in juz mode if juz starts midway through a surah (ayah.number > 1)', () => {
    const items = buildReaderItems('juz', [dummySurah1], [dummyAyah1_2]);
    expect(items).toHaveLength(1);
    expect(items[0]).toEqual({ kind: 'ayah', ayah: dummyAyah1_2 });
  });
});
