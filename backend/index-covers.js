/*
 * Run this script whenever you add or update cover descriptions.
 * Input:  ../covers.json
 * Output: index.json (stored beside server.js)
 *
 * Run from this directory after installing dependencies:
 *   npm install
 *   node index-covers.js
 */
import fs from "node:fs/promises";
import path from "node:path";
import OpenAI from "openai";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  console.error("Set OPENAI_API_KEY in your environment before indexing.");
  process.exit(1);
}
const openai = new OpenAI({ apiKey });
const catalogPath = path.resolve(__dirname, "../covers.json");
const outputPath = path.join(__dirname, "index.json");
const records = JSON.parse(await fs.readFile(catalogPath, "utf8"));

const usable = records.filter((cover) =>
  cover.id &&
  cover.image &&
  typeof cover.description === "string" &&
  cover.description.trim() &&
  !cover.image.includes("REPLACE-WITH-YOUR-COVER")
);

if (!usable.length) {
  console.error("No usable cover records found. Update covers.json with real image paths and descriptions first.");
  process.exit(1);
}

const indexed = [];
for (const cover of usable) {
  const searchableText = [
    cover.caption || "",
    cover.description || "",
    Array.isArray(cover.themes) ? cover.themes.join(", ") : "",
    cover.artist ? `Artist: ${cover.artist}` : "",
    cover.date ? `Publication date: ${cover.date}` : ""
  ].filter(Boolean).join("\n");

  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: searchableText
  });
  indexed.push({
    ...cover,
    embedding: response.data[0].embedding
  });
  console.log(`Indexed ${cover.id}`);
}

await fs.writeFile(outputPath, JSON.stringify(indexed), "utf8");
console.log(`Wrote ${indexed.length} covers to ${outputPath}`);
