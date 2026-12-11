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
const USER_AGENT = "AstraeaTarot/1.0 (personal tarot project; contact: local)";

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

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(url, attempt = 1) {
  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
  });
  if (response.status === 429) {
    if (attempt > 6) throw new Error(`HTTP 429 after ${attempt} attempts`);
    const wait = 15000 * attempt;
    console.log(`API 429, waiting ${wait / 1000}s...`);
    await sleep(wait);
    return fetchJson(url, attempt + 1);
  }
  if (!response.ok) throw new Error(`API HTTP ${response.status}`);
  return response.json();
}

async function buildUrlMap() {
  const map = new Map();
  const titles = cardSources.map((card) => `File:${card.source}`);
  for (let index = 0; index < titles.length; index += 40) {
    const batch = titles.slice(index, index + 40);
    const url =
      "https://commons.wikimedia.org/w/api.php?action=query&format=json" +
      "&prop=imageinfo&iiprop=url&iiurlwidth=1000&titles=" +
      encodeURIComponent(batch.join("|"));
    const data = await fetchJson(url);
    const pages = data.query?.pages ?? {};
    for (const page of Object.values(pages)) {
      const info = page.imageinfo?.[0];
      if (info?.thumburl || info?.url) {
        map.set(page.title, info.thumburl || info.url);
      }
    }
    await sleep(1200);
  }
  return map;
}

async function download(url, destination, attempt = 1) {
  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
    redirect: "follow",
  });
  if (response.status === 429) {
    if (attempt > 8) throw new Error(`HTTP 429 after ${attempt} attempts`);
    const wait = 10000 * attempt;
    console.log(`download 429, waiting ${wait / 1000}s...`);
    await sleep(wait);
    return download(url, destination, attempt + 1);
  }
  if (!response.ok || !response.body) {
    throw new Error(`HTTP ${response.status} for ${url}`);
  }
  await pipeline(Readable.fromWeb(response.body), createWriteStream(destination));
}

const urlMap = await buildUrlMap();
console.log(`Resolved ${urlMap.size} of ${cardSources.length} image URLs.`);

let completed = 0;
const failures = [];

for (const card of cardSources) {
  const sourceFile = path.join(SOURCE_DIR, `${card.slug}.png`);
  const outputFile = path.join(OUTPUT_DIR, `${card.slug}.webp`);

  if (!FORCE && (await exists(outputFile, 8_000))) {
    completed += 1;
    continue;
  }

  const url = urlMap.get(`File:${card.source}`);
  if (!url) {
    failures.push({ card: card.slug, error: "No URL from Commons API" });
    console.error(`FAILED ${card.slug}: no URL`);
    continue;
  }

  try {
    if (FORCE || !(await exists(sourceFile, 8_000))) {
      await download(url, sourceFile);
    }
    await sharp(sourceFile)
      .resize({ width: 700, withoutEnlargement: true })
      .webp({ quality: 82, effort: 5 })
      .toFile(outputFile);
    completed += 1;
    console.log(`[${completed}/${cardSources.length}] ${card.slug}`);
  } catch (error) {
    failures.push({ card: card.slug, error: String(error) });
    console.error(`FAILED ${card.slug}: ${error}`);
  }

  await sleep(450);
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
