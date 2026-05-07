import quranData from "../data/db.js";
import type { SearchResult, Surah } from "../types/quran.js";

class QuranService {
  getAllSurahs(): Array<
    Pick<Surah, "id" | "name_arabic" | "name_english" | "total_ayah">
  > {
    return quranData.map((surah) => ({
      id: surah.id,
      name_arabic: surah.name_arabic,
      name_english: surah.name_english,
      total_ayah: surah.total_ayah,
    }));
  }

  getSurahById(id: number | string): Surah | undefined {
    return quranData.find((surah) => surah.id === Number.parseInt(String(id), 10));
  }

  searchAyahs(keyword: string, page = 1, limit = 10) {
    if (!keyword) return { results: [], total: 0, page, totalPages: 0 };

    const lowercaseKeyword = keyword.toLowerCase();
    const results: SearchResult[] = [];

    for (const surah of quranData) {
      for (const ayah of surah.ayahs) {
        if (
          ayah.translation.toLowerCase().includes(lowercaseKeyword) ||
          ayah.arabic_text.includes(keyword)
        ) {
          results.push({
            surah_id: surah.id,
            ayah_number: ayah.ayah_number,
            arabic_text: ayah.arabic_text,
            translation: ayah.translation,
          });
        }
      }
    }

    const total = results.length;
    const startIndex = (page - 1) * limit;
    const paginatedResults = results.slice(startIndex, startIndex + limit);

    return {
      results: paginatedResults,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }
}

export default new QuranService();

