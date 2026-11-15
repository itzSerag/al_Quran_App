import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';
import { SURAH_NAMES_EN } from '../src/constants/surah-names-en';

const EN_EDITION = 'en.sahih';
const RAW_DIR = path.resolve(__dirname, '../data/raw');
const DB_PATH = path.resolve(__dirname, '../assets/db/quran_v1.db');

interface ApiAyah {
  number: number; // global 1..6236
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda: boolean | object;
}

interface ApiSurah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: 'Meccan' | 'Medinan';
  numberOfAyahs: number;
  ayahs: ApiAyah[];
}

interface ApiSurahMeta {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

function removeDiacritics(str: string): string {
  return str
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED\uFEFF]/g, '')
    .replace(/\u0671/g, '\u0627') // normalize alef wasla to normal alef
    .trim();
}

async function fetchOrLoadCached<T>(url: string, filename: string, refresh: boolean): Promise<T> {
  const filePath = path.join(RAW_DIR, filename);
  if (!refresh && fs.existsSync(filePath)) {
    console.log(`[Cache] Using existing ${filename}`);
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  }

  console.log(`[Fetch] Downloading ${url}...`);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
  }
  const json = await res.json();
  fs.writeFileSync(filePath, JSON.stringify(json, null, 2), 'utf8');
  return json as T;
}

async function main() {
  const refresh = process.argv.includes('--refresh');

  if (!fs.existsSync(RAW_DIR)) {
    fs.mkdirSync(RAW_DIR, { recursive: true });
  }

  const dbDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  // 1. Fetch data
  const uthmaniData = await fetchOrLoadCached<{ data: { surahs: ApiSurah[] } }>(
    'https://api.alquran.cloud/v1/quran/quran-uthmani',
    'quran-uthmani.json',
    refresh
  );

  const englishData = await fetchOrLoadCached<{ data: { surahs: ApiSurah[] } }>(
    `https://api.alquran.cloud/v1/quran/${EN_EDITION}`,
    `${EN_EDITION}.json`,
    refresh
  );

  const surahMetaData = await fetchOrLoadCached<{ data: ApiSurahMeta[] }>(
    'https://api.alquran.cloud/v1/surah',
    'surah-meta.json',
    refresh
  );

  // 2. Prepare SQLite DB
  if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
    console.log('[DB] Removed existing DB file');
  }

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = OFF');
  db.pragma('synchronous = OFF');

  db.exec(`
    CREATE TABLE surah (
      id INTEGER PRIMARY KEY,
      name_ar TEXT NOT NULL,
      name_en TEXT NOT NULL,
      name_en_translation TEXT NOT NULL,
      revelation_type TEXT NOT NULL CHECK (revelation_type IN ('Meccan','Medinan')),
      ayah_count INTEGER NOT NULL
    );

    CREATE TABLE ayah (
      id INTEGER PRIMARY KEY,
      surah_id INTEGER NOT NULL REFERENCES surah(id),
      number INTEGER NOT NULL,
      juz INTEGER NOT NULL,
      page INTEGER,
      text_ar TEXT NOT NULL,
      text_en TEXT NOT NULL,
      UNIQUE (surah_id, number)
    );

    CREATE INDEX idx_ayah_surah ON ayah (surah_id, number);
    CREATE INDEX idx_ayah_juz   ON ayah (juz, id);

    CREATE TABLE juz (
      id INTEGER PRIMARY KEY,
      start_surah_id INTEGER NOT NULL, start_ayah INTEGER NOT NULL,
      end_surah_id INTEGER NOT NULL,   end_ayah INTEGER NOT NULL,
      ayah_count INTEGER NOT NULL
    );

    CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  `);

  console.log('[DB] Tables created.');

  const insertSurah = db.prepare(`
    INSERT INTO surah (id, name_ar, name_en, name_en_translation, revelation_type, ayah_count)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertAyah = db.prepare(`
    INSERT INTO ayah (id, surah_id, number, juz, page, text_ar, text_en)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertJuz = db.prepare(`
    INSERT INTO juz (id, start_surah_id, start_ayah, end_surah_id, end_ayah, ayah_count)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertMeta = db.prepare(`
    INSERT INTO meta (key, value) VALUES (?, ?)
  `);

  const uthmaniSurahs = uthmaniData.data.surahs;
  const englishSurahs = englishData.data.surahs;
  const metaSurahs = surahMetaData.data;

  if (uthmaniSurahs.length !== 114 || englishSurahs.length !== 114 || metaSurahs.length !== 114) {
    throw new Error('All datasets must have exactly 114 surahs.');
  }

  let strippedSurahPrefixCount = 0;
  const TARGET_BISMILLAH_CLEAN = 'بسم الله الرحمن الرحيم';

  const transaction = db.transaction(() => {
    // Insert Surahs and Ayahs
    for (let sIdx = 0; sIdx < 114; sIdx++) {
      const uSurah = uthmaniSurahs[sIdx];
      const eSurah = englishSurahs[sIdx];
      const mSurah = metaSurahs[sIdx];

      const surahId = sIdx + 1;
      const nameEn = SURAH_NAMES_EN[sIdx];
      const nameEnTranslation = mSurah.englishNameTranslation;
      const revelationType = mSurah.revelationType;
      const ayahCount = uSurah.ayahs.length;

      let nameAr = mSurah.name;
      if (nameAr.startsWith('سُورَةُ ') || nameAr.startsWith('سورة ')) {
        nameAr = nameAr.replace(/^سُورَةُ\s*/, '').replace(/^سورة\s*/, '').trim();
        strippedSurahPrefixCount++;
      }

      insertSurah.run(surahId, nameAr, nameEn, nameEnTranslation, revelationType, ayahCount);

      for (let aIdx = 0; aIdx < ayahCount; aIdx++) {
        const uAyah = uSurah.ayahs[aIdx];
        const eAyah = eSurah.ayahs[aIdx];

        let textAr = uAyah.text.replace(/^\uFEFF/, '').trim();
        const textEn = eAyah.text.trim();
        const ayahNumber = uAyah.numberInSurah;
        const globalId = uAyah.number;
        const juz = uAyah.juz;
        const page = uAyah.page;

        // Bismillah handling:
        // For Surahs 2..114: if ayah 1, drop Bismillah tokens
        if (surahId >= 2 && ayahNumber === 1 && surahId !== 9) {
          const tokens = textAr.split(/\s+/);
          if (tokens.length < 4) {
            throw new Error(`Surah ${surahId} Ayah 1 has fewer than 4 tokens: ${textAr}`);
          }
          const first4Tokens = tokens.slice(0, 4).join(' ');
          const cleanedFirst4 = removeDiacritics(first4Tokens);

          if (cleanedFirst4 !== TARGET_BISMILLAH_CLEAN) {
            throw new Error(
              `Surah ${surahId} Ayah 1 Bismillah check failed! Found: "${cleanedFirst4}", expected "${TARGET_BISMILLAH_CLEAN}"`
            );
          }

          // Drop the first 4 tokens and keep remainder
          textAr = tokens.slice(4).join(' ').trim();
        }

        insertAyah.run(globalId, surahId, ayahNumber, juz, page, textAr, textEn);
      }
    }

    console.log(`[Surah] Processed 114 surahs. Stripped prefix 'سُورَةُ ' from ${strippedSurahPrefixCount} surahs.`);

    // Derive Juz table from ayah rows
    for (let j = 1; j <= 30; j++) {
      const row = db
        .prepare(`
          SELECT 
            MIN(id) AS min_id, MAX(id) AS max_id, COUNT(*) AS count
          FROM ayah WHERE juz = ?
        `)
        .get(j) as { min_id: number; max_id: number; count: number };

      const firstAyah = db
        .prepare('SELECT surah_id, number FROM ayah WHERE id = ?')
        .get(row.min_id) as { surah_id: number; number: number };

      const lastAyah = db
        .prepare('SELECT surah_id, number FROM ayah WHERE id = ?')
        .get(row.max_id) as { surah_id: number; number: number };

      insertJuz.run(j, firstAyah.surah_id, firstAyah.number, lastAyah.surah_id, lastAyah.number, row.count);
    }
    console.log('[Juz] Derived 30 juz records.');

    // Write meta rows
    const metaRows: [string, string][] = [
      ['db_version', '1'],
      ['text_source', 'Al-Quran Cloud (Uthmani) / Tanzil'],
      ['translation_edition', EN_EDITION],
      ['translation_name', 'Saheeh International'],
      ['built_at', new Date().toISOString()],
      ['attribution', 'Quran text from Tanzil / Al-Quran Cloud (Uthmani). English translation: Saheeh International.']
    ];

    for (const [key, value] of metaRows) {
      insertMeta.run(key, value);
    }
  });

  transaction();

  // Run VACUUM
  console.log('[DB] Running VACUUM...');
  db.exec('VACUUM');
  db.close();

  const stats = fs.statSync(DB_PATH);
  const sizeMb = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(`[DB] Build complete: ${DB_PATH} (${sizeMb} MB)`);
  if (stats.size > 5 * 1024 * 1024) {
    console.warn(`[Warning] DB size exceeds 5 MB target: ${sizeMb} MB`);
  }
}

main().catch((err) => {
  console.error('[Error building DB]:', err);
  process.exit(1);
});
