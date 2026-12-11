import { stat } from "node:fs/promises";
import path from "node:path";
import { cards } from "../data/cards.mjs";
import { spreads } from "../data/spreads.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const errors = [];

if (cards.length !== 78) {
  errors.push(`Expected 78 cards, found ${cards.length}.`);
}

const ids = new Set();
const slugs = new Set();
const imageChecks = [];

for (const card of cards) {
  if (ids.has(card.id)) errors.push(`Duplicate id: ${card.id}`);
  if (slugs.has(card.slug)) errors.push(`Duplicate slug: ${card.slug}`);
  ids.add(card.id);
  slugs.add(card.slug);

  if (!card.name || !card.nameId) errors.push(`${card.id}: missing name`);
  if (!card.image) errors.push(`${card.id}: missing image path`);

  for (const orientation of ["upright", "reversed"]) {
    const keywords = card.keywords?.[orientation];
    if (!Array.isArray(keywords) || keywords.length !== 3) {
      errors.push(`${card.id}: ${orientation} keywords must have 3 items`);
    }
    if (!card.meaning?.[orientation] || card.meaning[orientation].length < 80) {
      errors.push(`${card.id}: ${orientation} meaning is too short or missing`);
    }
    if (!card.advice?.[orientation] || card.advice[orientation].length < 30) {
      errors.push(`${card.id}: ${orientation} advice is too short or missing`);
    }
  }

  imageChecks.push(
    stat(path.join(ROOT, "public", card.image)).then(
      (info) => {
        if (info.size < 8_000) {
          errors.push(`${card.image}: file is suspiciously small`);
        }
      },
      () => errors.push(`${card.image}: file not found`),
    ),
  );
}

const majors = cards.filter((card) => card.arcana === "major");
const minors = cards.filter((card) => card.arcana === "minor");
if (majors.length !== 22) errors.push(`Expected 22 Major Arcana, found ${majors.length}.`);
if (minors.length !== 56) errors.push(`Expected 56 Minor Arcana, found ${minors.length}.`);

for (const suit of ["cups", "pentacles", "swords", "wands"]) {
  const count = minors.filter((card) => card.suit === suit).length;
  if (count !== 14) errors.push(`Expected 14 ${suit}, found ${count}.`);
}

if (spreads.length !== 4) errors.push(`Expected 4 spreads, found ${spreads.length}.`);
for (const spread of spreads) {
  if (spread.positions.length !== spread.count) {
    errors.push(`${spread.id}: position count does not match spread count`);
  }
  if (spread.count < 1 || spread.count > 5) {
    errors.push(`${spread.id}: count must be between 1 and 5`);
  }
}

await Promise.all(imageChecks);

if (errors.length) {
  console.error(`Card validation failed with ${errors.length} issue(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  `Card validation passed: ${cards.length} cards, ${majors.length} majors, ${minors.length} minors, ${spreads.length} spreads.`,
);
