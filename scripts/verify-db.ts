import path from 'path';
import Database from 'better-sqlite3';

const DB_PATH = path.resolve(__dirname, '../assets/db/quran_v1.db');

const CANONICAL_JUZ_STARTS: Record<number, { surah: number; ayah: number }> = {
  1: { surah: 1, ayah: 1 },
  2: { surah: 2, ayah: 142 },
  3: { surah: 2, ayah: 253 },
  4: { surah: 3, ayah: 93 },
  5: { surah: 4, ayah: 24 },
  6: { surah: 4, ayah: 148 },
  7: { surah: 5, ayah: 82 },
  8: { surah: 6, ayah: 111 },
  9: { surah: 7, ayah: 88 },
  10: { surah: 8, ayah: 41 },
  11: { surah: 9, ayah: 93 },
  12: { surah: 11, ayah: 6 },
  13: { surah: 12, ayah: 53 },
  14: { surah: 15, ayah: 1 },
  15: { surah: 17, ayah: 1 },
  16: { surah: 18, ayah: 75 },
  17: { surah: 21, ayah: 1 },
  18: { surah: 23, ayah: 1 },
  19: { surah: 25, ayah: 21 },
  20: { surah: 27, ayah: 56 },
  21: { surah: 29, ayah: 46 },
  22: { surah: 33, ayah: 31 },
  23: { surah: 36, ayah: 28 },
  24: { surah: 39, ayah: 32 },
  25: { surah: 41, ayah: 47 },
  26: { surah: 46, ayah: 1 },
  27: { surah: 51, ayah: 31 },
  28: { surah: 58, ayah: 1 },
  29: { surah: 67, ayah: 1 },
  30: { surah: 78, ayah: 1 }
};

function removeDiacritics(str: string): string {
  return str
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED\uFEFF]/g, '')
    .replace(/\u0671/g, '\u0627')
    .trim();
}

function verify() {
  console.log(`[Verify] Checking database: ${DB_PATH}`);
  const db = new Database(DB_PATH, { readonly: true });

  // 1. Surah count
  const surahCountRow = db.prepare('SELECT COUNT(*) AS count FROM surah').get() as { count: number };
  if (surahCountRow.count !== 114) {
    throw new Error(`Expected 114 surahs, found ${surahCountRow.count}`);
  }
  console.log('✓ 114 surahs verified.');

  // 2. Ayah count & contiguous IDs 1..6236
  const ayahCountRow = db.prepare('SELECT COUNT(*) AS count FROM ayah').get() as { count: number };
  if (ayahCountRow.count !== 6236) {
    throw new Error(`Expected 6236 ayahs, found ${ayahCountRow.count}`);
  }

  const minMaxAyah = db.prepare('SELECT MIN(id) AS min_id, MAX(id) AS max_id FROM ayah').get() as {
    min_id: number;
    max_id: number;
  };
  if (minMaxAyah.min_id !== 1 || minMaxAyah.max_id !== 6236) {
    throw new Error(`Ayah ID range not 1..6236: [${minMaxAyah.min_id}, ${minMaxAyah.max_id}]`);
  }

  // Check no gaps
  const gapCheck = db
    .prepare(`
      SELECT a1.id + 1 AS missing_id
      FROM ayah a1
      LEFT JOIN ayah a2 ON a2.id = a1.id + 1
      WHERE a2.id IS NULL AND a1.id < 6236
    `)
    .all();
  if (gapCheck.length > 0) {
    throw new Error(`Ayah IDs have gaps: ${JSON.stringify(gapCheck)}`);
  }
  console.log('✓ 6236 ayahs verified (contiguous 1..6236).');

  // 3. Per surah ayah_count equals actual rows; sum = 6236
  const surahMismatches = db
    .prepare(`
      SELECT s.id, s.name_en, s.ayah_count, COUNT(a.id) AS actual_count
      FROM surah s
      LEFT JOIN ayah a ON a.surah_id = s.id
      GROUP BY s.id
      HAVING s.ayah_count != actual_count
    `)
    .all();
  if (surahMismatches.length > 0) {
    throw new Error(`Surah ayah_count mismatches found: ${JSON.stringify(surahMismatches)}`);
  }

  const sumSurahs = db.prepare('SELECT SUM(ayah_count) AS total FROM surah').get() as { total: number };
  if (sumSurahs.total !== 6236) {
    throw new Error(`Sum of surah ayah_count is ${sumSurahs.total}, expected 6236`);
  }
  console.log('✓ Surah ayah counts match actual rows (sum = 6236).');

  // 4. No empty text_ar or text_en; no Latin letters or HTML tags in text_ar
  const emptyTexts = db
    .prepare(`
      SELECT id, surah_id, number FROM ayah
      WHERE length(trim(text_ar)) = 0 OR length(trim(text_en)) = 0
    `)
    .all();
  if (emptyTexts.length > 0) {
    throw new Error(`Empty Arabic or English texts found: ${JSON.stringify(emptyTexts)}`);
  }

  // Regex checks on text_ar
  const allArabicRows = db.prepare('SELECT id, surah_id, number, text_ar FROM ayah').all() as {
    id: number;
    surah_id: number;
    number: number;
    text_ar: string;
  }[];

  const latinRegex = /[a-zA-Z]/;
  const htmlRegex = /<[^>]+>/;

  for (const row of allArabicRows) {
    if (latinRegex.test(row.text_ar)) {
      throw new Error(`Latin characters found in ayah ${row.surah_id}:${row.number} (id: ${row.id}): "${row.text_ar}"`);
    }
    if (htmlRegex.test(row.text_ar)) {
      throw new Error(`HTML tags found in ayah ${row.surah_id}:${row.number} (id: ${row.id}): "${row.text_ar}"`);
    }
  }
  console.log('✓ Text integrity verified: no empty texts, no Latin characters, no HTML in text_ar.');

  // 5. No ayah 1 of surahs 2–114 starts with Bismillah
  const BISMILLAH_CLEAN = 'بسم الله الرحمن الرحيم';
  for (let s = 2; s <= 114; s++) {
    const row = db.prepare('SELECT text_ar FROM ayah WHERE surah_id = ? AND number = 1').get(s) as { text_ar: string };
    const tokens = row.text_ar.split(/\s+/).slice(0, 4).join(' ');
    const cleaned = removeDiacritics(tokens);
    if (cleaned === BISMILLAH_CLEAN) {
      throw new Error(`Surah ${s} Ayah 1 still starts with Bismillah: "${row.text_ar}"`);
    }
  }
  console.log('✓ Verified: No ayah 1 of surahs 2–114 starts with Bismillah.');

  // 6. Juz count and canonical start boundaries
  const juzCountRow = db.prepare('SELECT COUNT(*) AS count FROM juz').get() as { count: number };
  if (juzCountRow.count !== 30) {
    throw new Error(`Expected 30 juz records, found ${juzCountRow.count}`);
  }

  const juzSumRow = db.prepare('SELECT SUM(ayah_count) AS total FROM juz').get() as { total: number };
  if (juzSumRow.total !== 6236) {
    throw new Error(`Sum of juz ayah_count is ${juzSumRow.total}, expected 6236`);
  }

  const juzList = db.prepare('SELECT * FROM juz ORDER BY id').all() as {
    id: number;
    start_surah_id: number;
    start_ayah: number;
    end_surah_id: number;
    end_ayah: number;
    ayah_count: number;
  }[];

  for (const j of juzList) {
    const canonical = CANONICAL_JUZ_STARTS[j.id];
    if (j.start_surah_id !== canonical.surah || j.start_ayah !== canonical.ayah) {
      throw new Error(
        `Juz ${j.id} boundary mismatch! Expected ${canonical.surah}:${canonical.ayah}, found ${j.start_surah_id}:${j.start_ayah}`
      );
    }
  }
  console.log('✓ All 30 canonical juz boundaries and ayah counts verified.');

  // 7. Print 5 sample ayahs (1:1, 2:255, 36:1, 112:1, 114:6)
  const samples = [
    { surah: 1, ayah: 1 },
    { surah: 2, ayah: 255 },
    { surah: 36, ayah: 1 },
    { surah: 112, ayah: 1 },
    { surah: 114, ayah: 6 }
  ];

  console.log('\n================ SAMPLE AYAHS FOR VISUAL REVIEW ================');
  for (const s of samples) {
    const row = db
      .prepare(`
        SELECT a.surah_id, a.number, s.name_ar, s.name_en, a.text_ar, a.text_en
        FROM ayah a
        JOIN surah s ON s.id = a.surah_id
        WHERE a.surah_id = ? AND a.number = ?
      `)
      .get(s.surah, s.ayah) as {
      surah_id: number;
      number: number;
      name_ar: string;
      name_en: string;
      text_ar: string;
      text_en: string;
    };

    console.log(`\n[Surah ${row.name_en} (${row.name_ar}) — ${row.surah_id}:${row.number}]`);
    console.log(`Arabic:  ${row.text_ar}`);
    console.log(`English: ${row.text_en}`);
  }
  console.log('=================================================================\n');

  db.close();
  console.log('✓ ALL DATABASE VERIFICATION CHECKS PASSED SUCCESSFULLY.');
}

try {
  verify();
  process.exit(0);
} catch (err) {
  console.error('\n❌ Verification Failed:', err);
  process.exit(1);
}
