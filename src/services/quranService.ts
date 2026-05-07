import fs from "fs";
import path from "path";
import quranData, { getFilesystemSurahsDir } from "../data/db.js";
import type { Ayah, SearchResult, Surah } from "../types/quran.js";

type FrontendChapterJson = {
  id: number;
  name: string;
  translation?: string;
  transliteration?: string;
  total_verses?: number;
  verses: Array<{ id: number; text: string; translation: string }>;
};

class QuranService {
  private enrichSurahFromDisk(meta: Surah): Surah | undefined {
    const dir = getFilesystemSurahsDir();
    if (!dir) return undefined;

    const filePath = path.join(dir, `${meta.id}.json`);
    if (!fs.existsSync(filePath)) return undefined;

    try {
      const raw = fs.readFileSync(filePath, "utf8");
      const chapter = JSON.parse(raw) as FrontendChapterJson;

      const ayahs: Ayah[] = (chapter.verses ?? []).map((v) => ({
        ayah_number: v.id,
        arabic_text: v.text,
        translation: v.translation ?? "",
      }));

      return {
        id: chapter.id ?? meta.id,
        name_arabic: chapter.name ?? meta.name_arabic,
        name_english:
          chapter.translation ?? chapter.transliteration ?? meta.name_english,
        total_ayah:
          chapter.total_verses ??
          ayahs.length ??
          meta.total_ayah,
        ayahs,
      };
    } catch {
      return undefined;
    }
  }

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
    const surahId = Number.parseInt(String(id), 10);
    const surah = quranData.find((s) => s.id === surahId);
    if (!surah) return undefined;

    if (surah.ayahs.length > 0) {
      return surah;
    }

    const enriched = this.enrichSurahFromDisk(surah);
    return enriched ?? surah;
  }

  searchAyahs(keyword: string, page = 1, limit = 10) {
    if (!keyword) return { results: [], total: 0, page, totalPages: 0 };

    const lowercaseKeyword = keyword.toLowerCase();
    const results: SearchResult[] = [];

    for (const surah of quranData) {
      const resolved = surah.ayahs.length > 0 ? surah : this.enrichSurahFromDisk(surah);
      if (!resolved) continue;

      for (const ayah of resolved.ayahs) {
        if (
          ayah.translation.toLowerCase().includes(lowercaseKeyword) ||
          ayah.arabic_text.includes(keyword)
        ) {
          results.push({
            surah_id: resolved.id,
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
