import type { Request, Response, NextFunction } from "express";
import quranService from "../services/quranService.js";

export const search = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q, page = "1", limit = "10" } = req.query;
    const query = String(q ?? "");

    if (!query || query.trim() === "") {
      return res
        .status(400)
        .json({ error: "Search keyword is required (e.g., ?q=keyword)" });
    }

    const pageNum = Number.parseInt(String(page), 10) > 0
      ? Number.parseInt(String(page), 10)
      : 1;
    const limitNum = Number.parseInt(String(limit), 10) > 0
      ? Number.parseInt(String(limit), 10)
      : 10;

    const results = quranService.searchAyahs(query.trim(), pageNum, limitNum);
    return res.json(results);
  } catch (error) {
    return next(error);
  }
};

