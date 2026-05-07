import type { Request, Response, NextFunction } from "express";
import quranService from "../services/quranService.js";

const MADANI_SURAH_IDS = new Set<number>([
  2, 3, 4, 5, 8, 9, 13, 22, 24, 33, 47, 48, 49, 55, 57, 58, 59, 60, 61, 62,
  63, 64, 65, 66, 76, 98, 99, 110,
]);

const getRevelationPlace = (id: number) =>
  MADANI_SURAH_IDS.has(id) ? "Madinah" : "Makkah";

export const getAllSurahs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const surahs = quranService.getAllSurahs();
    res.json(surahs);
  } catch (error) {
    next(error);
  }
};

export const getSurahAyahs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const surahId = Number.parseInt(idParam, 10);

    if (Number.isNaN(surahId) || surahId < 1 || surahId > 114) {
      return res
        .status(400)
        .json({ error: "Invalid Surah ID. Must be between 1 and 114." });
    }

    const surah = quranService.getSurahById(surahId);
    if (!surah) {
      return res.status(404).json({ error: "Surah not found" });
    }

    const response = {
      surah_info: {
        id: surah.id,
        name_arabic: surah.name_arabic,
        name_english: surah.name_english,
        total_ayah: surah.total_ayah,
        revelation_place: getRevelationPlace(surah.id),
      },
      ayahs: surah.ayahs,
    };

    return res.json(response);
  } catch (error) {
    return next(error);
  }
};

