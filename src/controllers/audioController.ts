import type { Request, Response, NextFunction } from "express";
import audioService from "../services/audioService.js";

export const getReciters = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    return res.json({
      defaultReciter: audioService.getDefaultReciter(),
      reciters: audioService.getReciters(),
    });
  } catch (error) {
    return next(error);
  }
};

export const getSurahAudio = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const surahIdParam = Array.isArray(req.params.surahId) ? req.params.surahId[0] : req.params.surahId;
    const surahId = Number.parseInt(surahIdParam, 10);
    const from = Number.parseInt(String(req.query.from ?? "1"), 10);
    const reciter = String(req.query.reciter ?? audioService.getDefaultReciter());

    if (Number.isNaN(surahId) || surahId < 1 || surahId > 114) {
      return res.status(400).json({ error: "Invalid surahId. Must be 1-114." });
    }

    const data = audioService.buildSurahAudioUrls(surahId, from, reciter);
    if (!data) {
      return res.status(404).json({ error: "Surah not found" });
    }

    return res.json(data);
  } catch (error) {
    return next(error);
  }
};

export const getAyahAudio = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const surahIdParam = Array.isArray(req.params.surahId) ? req.params.surahId[0] : req.params.surahId;
    const ayahNumberParam = Array.isArray(req.params.ayahNumber) ? req.params.ayahNumber[0] : req.params.ayahNumber;
    const surahId = Number.parseInt(surahIdParam, 10);
    const ayahNumber = Number.parseInt(ayahNumberParam, 10);
    const reciter = String(req.query.reciter ?? audioService.getDefaultReciter());

    if (Number.isNaN(surahId) || surahId < 1 || surahId > 114) {
      return res.status(400).json({ error: "Invalid surahId. Must be 1-114." });
    }

    if (Number.isNaN(ayahNumber) || ayahNumber < 1) {
      return res.status(400).json({ error: "Invalid ayahNumber." });
    }

    const data = audioService.buildAyahAudioUrl(surahId, ayahNumber, reciter);
    if (!data) {
      return res.status(404).json({ error: "Ayah not found" });
    }

    return res.json(data);
  } catch (error) {
    return next(error);
  }
};

