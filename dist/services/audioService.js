import quranData from "../data/db.js";
const RECITERS = [
    { id: "ar.alafasy", label: "Mishary Alafasy" },
    { id: "ar.abdurrahmaansudais", label: "Abdurrahmaan As-Sudais" },
];
const defaultReciter = RECITERS[0].id;
const surahGlobalStart = new Map();
let running = 1;
for (const surah of quranData) {
    surahGlobalStart.set(surah.id, running);
    running += surah.total_ayah;
}
class AudioService {
    getReciters() {
        return RECITERS;
    }
    getDefaultReciter() {
        return defaultReciter;
    }
    buildAyahAudioUrl(surahId, ayahNumber, reciter = defaultReciter) {
        const start = surahGlobalStart.get(surahId);
        if (!start)
            return null;
        const globalAyah = start + (ayahNumber - 1);
        return {
            surah_id: surahId,
            ayah_number: ayahNumber,
            global_ayah: globalAyah,
            reciter,
            url: `https://cdn.islamic.app/quran/audio/${reciter}/${globalAyah}.mp3`,
        };
    }
    buildSurahAudioUrls(surahId, from = 1, reciter = defaultReciter) {
        const surah = quranData.find((s) => s.id === surahId);
        if (!surah)
            return null;
        const startFrom = Math.max(1, from);
        if (startFrom > surah.total_ayah) {
            return {
                surah_id: surahId,
                from: startFrom,
                to: surah.total_ayah,
                reciter,
                audioUrls: [],
            };
        }
        const audioUrls = [];
        for (let verse = startFrom; verse <= surah.total_ayah; verse += 1) {
            const row = this.buildAyahAudioUrl(surahId, verse, reciter);
            if (row?.url) {
                audioUrls.push(row.url);
            }
        }
        return {
            surah_id: surahId,
            from: startFrom,
            to: surah.total_ayah,
            reciter,
            audioUrls,
        };
    }
}
export default new AudioService();
