import fs from "fs";
import path from "path";
import type { Surah } from "../types/quran.js";

type QuranData = Surah[];

type IndexSurahJson = {
  id: number;
  name: string;
  transliteration?: string;
  translation?: string;
  total_verses: number;
};

function resolveDataPath(): string {
  if (process.env.QURAN_DATA_PATH) return process.env.QURAN_DATA_PATH;

  return path.resolve(process.cwd(), "data", "quran.json");
}

function findMonorepoSurahsDir(): string | null {
  const candidates = [
    path.resolve(process.cwd(), "..", "quran-frontend", "data", "surahs"),
    path.resolve(process.cwd(), "data", "surahs"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "index.json"))) {
      return dir;
    }
  }
  return null;
}

function loadFromIndex(dir: string): QuranData | null {
  try {
    const raw = fs.readFileSync(path.join(dir, "index.json"), "utf8");
    const rows = JSON.parse(raw) as IndexSurahJson[];
    if (!Array.isArray(rows) || rows.length === 0) return null;

    return rows.map((entry) => ({
      id: entry.id,
      name_arabic: entry.name,
      name_english: entry.translation ?? entry.transliteration ?? "",
      total_ayah: entry.total_verses,
      ayahs: [],
    }));
  } catch {
    return null;
  }
}

const dataPath = resolveDataPath();

let filesystemSurahsDir: string | null = null;

let quranData: QuranData = [];
try {
  if (fs.existsSync(dataPath)) {
    const rawData = fs.readFileSync(dataPath, "utf8");
    quranData = JSON.parse(rawData) as QuranData;
  } else {
    console.warn(
      `Quran dataset not found at "${dataPath}". Set QURAN_DATA_PATH or add data/quran.json.`,
    );
    filesystemSurahsDir = findMonorepoSurahsDir();
    if (filesystemSurahsDir) {
      const fallback = loadFromIndex(filesystemSurahsDir);
      if (fallback) {
        quranData = fallback;
        console.warn(
          `Loaded surah metadata from "${filesystemSurahsDir}" (ayat text loaded per request when needed).`,
        );
      }
    } else {
      console.warn(
        "Could not locate quran.json or quran-frontend/data/surahs/index.json.",
      );
    }
  }
} catch (error) {
  console.error("Error loading Quran dataset:", error);
}

export default quranData;

export function getFilesystemSurahsDir(): string | null {
  return filesystemSurahsDir;
}
