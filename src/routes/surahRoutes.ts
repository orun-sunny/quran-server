import { Router } from "express";
import { getAllSurahs, getSurahAyahs } from "../controllers/surahController.js";

const router = Router();

router.get("/", getAllSurahs);
router.get("/:id", getSurahAyahs);

export default router;

