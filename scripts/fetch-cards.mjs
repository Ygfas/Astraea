import { mkdir, writeFile, stat } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "node:path";
import sharp from "sharp";
import { cardSources } from "../data/card-sources.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const SOURCE_DIR = path.join(ROOT, "assets", "cards-source");
const OUTPUT_DIR = path.join(ROOT, "public", "cards");
const FORCE = process.argv.includes("--force");
const USER_AGENT = "AstraeaTarot/1.0 (personal tarot project)";

await mkdir(SOURCE_DIR, { recursive: true });
await mkdir(OUTPUT_DIR, { recursive: true });

async function exists(file, minimum = 1024) {
  try {
    const info = await stat(file);
    return info.size >= minimum;
  } catch {
    return false;
  }
}

async function download(source, destination) {
  const encoded = encodeURIComponent(source);
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encoded}?width=1000`;
  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
    redirect: "follow",
  });
  if (!response.ok || !response.body) {
    throw new Error(`HTTP ${response.status} for ${source}`);
  }
  await pipeline(Readable.fromWeb(response.body), createWriteStream(destination));
}

let completed = 0;
const failures = [];

for (const card of cardSources) {
  const sourceFile = path.join(SOURCE_DIR, `${card.slug}.png`);
  const outputFile = path.join(OUTPUT_DIR, `${card.slug}.webp`);

  if (!FORCE && (await exists(outputFile, 8_000))) {
    completed += 1;
    continue;
  }

  try {
    if (FORCE || !(await exists(sourceFile, 8_000))) {
      await download(card.source, sourceFile);
    }
    await sharp(sourceFile)
      .resize({ width: 700, withoutEnlargement: true })
      .webp({ quality: 82, effort: 5 })
      .toFile(outputFile);
    completed += 1;
    console.log(`[${completed}/${cardSources.length}] ${card.slug}`);
  } catch (error) {
    failures.push({ card: card.slug, source: card.source, error: String(error) });
    console.error(`FAILED ${card.slug}: ${error}`);
  }

  await new Promise((resolve) => setTimeout(resolve, 180));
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
