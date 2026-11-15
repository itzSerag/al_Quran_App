import { SQLiteDatabase } from 'expo-sqlite';
import { Ayah, JuzListItem, MetaItem, Surah } from './types';

export async function getSurahs(db: SQLiteDatabase): Promise<Surah[]> {
  return await db.getAllAsync<Surah>('SELECT * FROM surah ORDER BY id ASC');
}

export async function getSurah(db: SQLiteDatabase, id: number): Promise<Surah | null> {
  return await db.getFirstAsync<Surah>('SELECT * FROM surah WHERE id = ?', [id]);
}

export async function getSurahAyahs(db: SQLiteDatabase, surahId: number): Promise<Ayah[]> {
  return await db.getAllAsync<Ayah>(
    'SELECT * FROM ayah WHERE surah_id = ? ORDER BY number ASC',
    [surahId]
  );
}

export async function getJuzList(db: SQLiteDatabase): Promise<JuzListItem[]> {
  return await db.getAllAsync<JuzListItem>(`
    SELECT 
      j.*, 
      s.name_ar AS start_name_ar, 
      s.name_en AS start_name_en, 
      a.text_ar AS first_text_ar 
    FROM juz j 
    JOIN surah s ON s.id = j.start_surah_id 
    JOIN ayah a ON a.surah_id = j.start_surah_id AND a.number = j.start_ayah 
    ORDER BY j.id ASC
  `);
}

export async function getJuzAyahs(db: SQLiteDatabase, juzId: number): Promise<Ayah[]> {
  return await db.getAllAsync<Ayah>(
    'SELECT * FROM ayah WHERE juz = ? ORDER BY id ASC',
    [juzId]
  );
}

export async function getMeta(db: SQLiteDatabase): Promise<MetaItem[]> {
  return await db.getAllAsync<MetaItem>('SELECT * FROM meta');
}
