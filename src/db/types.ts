export interface Surah {
  id: number;
  name_ar: string;
  name_en: string;
  name_en_translation: string;
  revelation_type: 'Meccan' | 'Medinan';
  ayah_count: number;
}

export interface Ayah {
  id: number;
  surah_id: number;
  number: number;
  juz: number;
  page: number | null;
  text_ar: string;
  text_en: string;
}

export interface Juz {
  id: number;
  start_surah_id: number;
  start_ayah: number;
  end_surah_id: number;
  end_ayah: number;
  ayah_count: number;
}

export interface JuzListItem extends Juz {
  start_name_ar: string;
  start_name_en: string;
  first_text_ar: string;
}

export interface MetaItem {
  key: string;
  value: string;
}
