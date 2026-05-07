import express from "express";
import cors from "cors";
import searchRoutes from "./routes/searchRoutes.js";
import surahRoutes from "./routes/surahRoutes.js";
import audioRoutes from "./routes/audioRoutes.js";

const app = express();
const port = Number.parseInt(process.env.PORT ?? "5001", 10);

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "Welcome to the Quran API" });
});

app.use("/api/surahs", surahRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/audio", audioRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

