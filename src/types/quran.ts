export interface Ayah {
  ayah_number: number;
  arabic_text: string;
  translation: string;
}

export interface Surah {
  id: number;
  name_arabic: string;
  name_english: string;
  total_ayah: number;
  ayahs: Ayah[];
}

export interface SearchResult {
  surah_id: number;
  ayah_number: number;
  arabic_text: string;
  translation: string;
}

