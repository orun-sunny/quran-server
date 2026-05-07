import fs from "fs";
import path from "path";
import type { Surah } from "../types/quran.js";

type QuranData = Surah[];

function resolveDataPath(): string {
  // 1) Allow explicit override for different deployments
  if (process.env.QURAN_DATA_PATH) return process.env.QURAN_DATA_PATH;

  // 2) Default to a local file inside this backend project
  //    Expected location: <projectRoot>/data/quran.json
  return path.resolve(process.cwd(), "data", "quran.json");
}

const dataPath = resolveDataPath();

let quranData: QuranData = [];
try {
  if (fs.existsSync(dataPath)) {
    const rawData = fs.readFileSync(dataPath, "utf8");
    quranData = JSON.parse(rawData) as QuranData;
  } else {
    console.warn(
      `Quran dataset not found at "${dataPath}". Set QURAN_DATA_PATH or add data/quran.json.`,
    );
  }
} catch (error) {
  console.error("Error loading Quran dataset:", error);
}

export default quranData;
