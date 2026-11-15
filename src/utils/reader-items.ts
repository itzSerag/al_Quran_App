import { Ayah, Surah } from '../db/types';

export type ReaderItem =
  | { kind: 'banner'; surah: Surah }
  | { kind: 'ayah'; ayah: Ayah };

export function buildReaderItems(
  mode: 'surah' | 'juz',
  surahs: Surah[],
  ayahs: Ayah[]
): ReaderItem[] {
  if (ayahs.length === 0) {
    return [];
  }

  const surahMap = new Map<number, Surah>(surahs.map((s) => [s.id, s]));

  if (mode === 'surah') {
    const surahId = ayahs[0].surah_id;
    const currentSurah = surahMap.get(surahId) ?? surahs[0];
    const items: ReaderItem[] = [];
    if (currentSurah) {
      items.push({ kind: 'banner', surah: currentSurah });
    }
    for (const ayah of ayahs) {
      items.push({ kind: 'ayah', ayah });
    }
    return items;
  }

  // mode === 'juz'
  const items: ReaderItem[] = [];
  for (const ayah of ayahs) {
    if (ayah.number === 1) {
      const s = surahMap.get(ayah.surah_id);
      if (s) {
        items.push({ kind: 'banner', surah: s });
      }
    }
    items.push({ kind: 'ayah', ayah });
  }

  return items;
}
