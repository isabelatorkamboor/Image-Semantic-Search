/*
 * Minimal semantic-search backend.
 *
 * Required environment variable:
 *   OPENAI_API_KEY
 *
 * Optional environment variables:
 *   FRONTEND_ORIGIN=https://YOUR-USERNAME.github.io
 *   PORT=3000
 *
 * This backend expects `index.json` to contain records from covers.json,
 * each with an `embedding` array. Generate that file using index-covers.js.
 */
import express from "express";
import cors from "cors";
import OpenAI from "openai";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  console.error("Missing OPENAI_API_KEY environment variable.");
  process.exit(1);
}
const openai = new OpenAI({ apiKey });

const origin = process.env.FRONTEND_ORIGIN;
app.use(cors(origin ? { origin } : {}));
app.use(express.json({ limit: "20kb" }));

function cosineSimilarity(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || !a.length) return -1;
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return normA && normB ? dot / (Math.sqrt(normA) * Math.sqrt(normB)) : -1;
}

async function loadIndex() {
  const indexPath = path.join(__dirname, "index.json");
  const raw = await fs.readFile(indexPath, "utf8");
  return JSON.parse(raw);
}

app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/search", async (req, res) => {
  try {
    const query = typeof req.body?.query === "string" ? req.body.query.trim() : "";
    if (!query || query.length > 500) {
      return res.status(400).json({ error: "Provide a search query up to 500 characters." });
    }

    const records = await loadIndex();
    const embedded = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: query
    });
    const queryVector = embedded.data[0].embedding;

    const ranked = records
      .filter((record) => Array.isArray(record.embedding))
      .map((record) => ({ ...record, score: cosineSimilarity(queryVector, record.embedding) }))
      .filter((record) => record.score >= 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 30)
      .map(({ embedding, ...record }) => record);

    res.json({ results: ranked });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ error: "Search could not be completed." });
  }
});

app.listen(port, () => console.log(`Cover search backend listening on port ${port}`));
