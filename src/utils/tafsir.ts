import ayahTextJson from '../constants/ayah-text-ar.json';
import navigation from '../constants/navigation.json';
import tafsirJson from '../constants/tafsir-muyassar.json';
import type { AyahRef } from './ayah-hit-test';

const tafsirMap = tafsirJson as Record<string, string>;
const ayahTextMap = ayahTextJson as Record<string, string>;

export interface AyahTafsirEntry {
  surah: number;
  ayah: number;
  surahNameAr: string;
  surahNameEn: string;
  textAr: string;
  tafsirAr: string;
}

export function getAyahTafsir(surah: number, ayah: number): AyahTafsirEntry | null {
  const surahMeta = navigation.surahs[surah - 1];
  if (!Number.isInteger(surah) || !Number.isInteger(ayah) || !surahMeta || ayah < 1 || ayah > surahMeta.ayahCount) return null;

  const key = `${surah}:${ayah}`;
  const tafsirAr = tafsirMap[key];
  const textAr = ayahTextMap[key];
  if (!tafsirAr || !textAr) return null;

  return {
    surah,
    ayah,
    surahNameAr: surahMeta.nameAr,
    surahNameEn: surahMeta.nameEn,
    textAr,
    tafsirAr,
  };
}

export function stepAyah(surah: number, ayah: number, delta: -1 | 1): AyahRef | null {
  const surahMeta = navigation.surahs[surah - 1];
  if (!Number.isInteger(surah) || !Number.isInteger(ayah) || !surahMeta || ayah < 1 || ayah > surahMeta.ayahCount || (delta !== -1 && delta !== 1)) return null;

  const nextAyah = ayah + delta;
  if (nextAyah >= 1 && nextAyah <= surahMeta.ayahCount) {
    return { surah, ayah: nextAyah };
  }

  if (delta === 1 && surah < navigation.surahs.length) {
    return { surah: surah + 1, ayah: 1 };
  }

  if (delta === -1 && surah > 1) {
    const prevSurah = navigation.surahs[surah - 2];
    return { surah: surah - 1, ayah: prevSurah.ayahCount };
  }

  return null;
}
