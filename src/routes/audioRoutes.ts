import { Router } from "express";
import { getAyahAudio, getReciters, getSurahAudio } from "../controllers/audioController.js";

const router = Router();

router.get("/reciters", getReciters);
router.get("/surah/:surahId", getSurahAudio);
router.get("/ayah/:surahId/:ayahNumber", getAyahAudio);

export default router;

