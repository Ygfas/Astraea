import { mkdir, stat } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "node:path";
import sharp from "sharp";
import { cardSources } from "../data/card-sources.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const SOURCE_DIR = path.join(ROOT, "assets", "cards-source-github");
const OUTPUT_DIR = path.join(ROOT, "public", "cards");
const FORCE = process.argv.includes("--force");
const BASE =
  "https://raw.githubusercontent.com/mixvlad/TarotCards/main/tarot/rider-waite/720px";

const suitPrefix = {
  cups: "Cups",
  pentacles: "Pents",
  swords: "Swords",
  wands: "Wands",
};

function fileFor(card) {
  if (card.arcana === "major") {
    const name = card.name.replace(/^The\s+/, "").replace(/\s+/g, "_");
    return `${card.rank}_${name}.jpg`;
  }
  return `${suitPrefix[card.suit]}${card.id.split("-")[1]}.jpg`;
}

async function exists(file, minimum = 1024) {
  try {
    const info = await stat(file);
    return info.size >= minimum;
  } catch {
    return false;
  }
}

await mkdir(SOURCE_DIR, { recursive: true });
await mkdir(OUTPUT_DIR, { recursive: true });

let completed = 0;
const failures = [];

for (const card of cardSources) {
  const remoteFile = fileFor(card);
  const sourceFile = path.join(SOURCE_DIR, `${card.slug}.jpg`);
  const outputFile = path.join(OUTPUT_DIR, `${card.slug}.webp`);

  if (!FORCE && (await exists(outputFile, 8_000))) {
    completed += 1;
    continue;
  }

  try {
    if (FORCE || !(await exists(sourceFile, 8_000))) {
      const response = await fetch(`${BASE}/${remoteFile}`, {
        headers: { "User-Agent": "AstraeaTarot/1.0" },
      });
      if (!response.ok || !response.body) {
        throw new Error(`HTTP ${response.status} for ${remoteFile}`);
      }
      await pipeline(
        Readable.fromWeb(response.body),
        createWriteStream(sourceFile),
      );
    }

    await sharp(sourceFile)
      .resize({ width: 700, withoutEnlargement: true })
      .webp({ quality: 84, effort: 5 })
      .toFile(outputFile);

    completed += 1;
    console.log(`[${completed}/${cardSources.length}] ${card.slug}`);
  } catch (error) {
    failures.push({ card: card.slug, error: String(error) });
    console.error(`FAILED ${card.slug}: ${error}`);
  }
}

if (failures.length) {
  console.error(`\n${failures.length} failed:`);
  for (const failure of failures) {
    console.error(`- ${failure.card}: ${failure.error}`);
  }
  process.exitCode = 1;
} else {
  console.log(`\nDone. ${completed} card images ready in public/cards.`);
}
