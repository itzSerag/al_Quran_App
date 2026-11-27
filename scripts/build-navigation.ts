import fs from 'fs';
import path from 'path';
import { SURAH_NAMES_EN } from '../src/constants/surah-names-en';
import { SURAH_NAME_SPELLINGS } from '../src/constants/surah-name-spellings';

// Navigation only: no Quran verse text is copied into the UI dataset.
const root = path.resolve(__dirname, '..');
const raw = JSON.parse(fs.readFileSync(path.join(root, 'data/raw/quran-uthmani.json'), 'utf8'));
const metadata = fs.readFileSync(path.join(root, 'data/raw/tanzil-quran-data.xml'), 'utf8');
const names = [...metadata.matchAll(/<sura\s[^>]*?\sname="([^"]+)"/g)].map(match => match[1]);
if (names.length !== 114) throw new Error('Expected 114 source surah names');
const surahs = raw.data.surahs.map((s: any, i: number) => ({
  id: s.number, nameAr: SURAH_NAME_SPELLINGS[s.number] ?? names[i], nameEn: SURAH_NAMES_EN[i],
  ayahCount: s.ayahs.length, page: s.ayahs[0].page,
}));
const verses = raw.data.surahs.flatMap((s: any) => s.ayahs.map((a: any) => ({
  surah: s.number, ayah: a.numberInSurah, page: a.page, juz: a.juz,
})));
const pages = Array.from({ length: 604 }, (_, i) => {
  const onPage = verses.filter((a: any) => a.page === i + 1);
  const first = onPage[0];
  const last = onPage[onPage.length - 1];
  if (!first) throw new Error(`Missing page ${i + 1}`);
  return { page: i + 1, surah: first.surah, endSurah: last.surah,
    ayah: first.ayah, juz: first.juz, endJuz: last.juz };
});
const juz = Array.from({ length: 30 }, (_, i) => {
  const first = verses.find((a: any) => a.juz === i + 1);
  if (!first) throw new Error(`Missing juz ${i + 1}`);
  return { id: i + 1, page: first.page, surah: first.surah, ayah: first.ayah };
});
if (surahs.length !== 114 || verses.length !== 6236) throw new Error('Incomplete source');
fs.writeFileSync(path.join(root, 'src/constants/navigation.json'), JSON.stringify({ surahs, juz, pages }, null, 2) + '\n');
console.log('Built 114 surah, 30 juz, and 604 page navigation entries.');
