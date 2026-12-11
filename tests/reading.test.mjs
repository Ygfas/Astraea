import { describe, expect, it } from "vitest";
import { cards } from "../data/cards.mjs";
import { spreads } from "../data/spreads.mjs";
import {
  composeReading,
  createReading,
  createShuffledDeck,
  drawOrientation,
  formatReading,
  summarizeReading,
} from "../lib/reading.mjs";
import { mulberry32 } from "../lib/random.mjs";

describe("deck", () => {
  it("shuffles all 78 cards without losing or duplicating any", () => {
    const deck = createShuffledDeck(mulberry32(1));
    expect(deck).toHaveLength(78);
    expect(new Set(deck.map((card) => card.id)).size).toBe(78);
    expect(new Set(deck.map((card) => card.id))).toEqual(
      new Set(cards.map((card) => card.id)),
    );
  });

  it("draws valid orientations", () => {
    const random = mulberry32(42);
    const values = new Set(
      Array.from({ length: 100 }, () => drawOrientation(random)),
    );
    expect(values).toEqual(new Set(["upright", "reversed"]));
  });
});

describe("readings", () => {
  for (const spread of spreads) {
    it(`creates a valid ${spread.name} reading`, () => {
      const reading = createReading(spread.id, mulberry32(7));
      expect(reading.draws).toHaveLength(spread.count);
      expect(new Set(reading.draws.map((draw) => draw.card.id)).size).toBe(
        spread.count,
      );
      expect(reading.deck).toHaveLength(78 - spread.count);
      for (const draw of reading.draws) {
        expect(["upright", "reversed"]).toContain(draw.orientation);
        expect(spread.positions.map((position) => position.id)).toContain(
          draw.position.id,
        );
      }
    });
  }

  it("composes entries and a non-empty summary", () => {
    const reading = composeReading(createReading("three", mulberry32(99)));
    expect(reading.entries).toHaveLength(3);
    for (const entry of reading.entries) {
      expect(entry.keywords).toHaveLength(3);
      expect(entry.meaning.length).toBeGreaterThan(80);
      expect(entry.advice.length).toBeGreaterThan(30);
      expect(entry.lead).toContain(entry.card.name);
    }
    expect(reading.summary.length).toBeGreaterThan(80);
  });

  it("writes a shareable reading", () => {
    const reading = composeReading(createReading("five", mulberry32(123)));
    const text = formatReading(reading);
    for (const entry of reading.entries) {
      expect(text).toContain(entry.card.name);
      expect(text).toContain(entry.position.label);
    }
    expect(text).toContain("Benang merah");
  });

  it("has complete content for every card", () => {
    for (const card of cards) {
      expect(card.name.length).toBeGreaterThan(0);
      expect(card.image).toMatch(/^\/cards\/.+\.webp$/);
      for (const orientation of ["upright", "reversed"]) {
        expect(card.keywords[orientation]).toHaveLength(3);
        expect(card.meaning[orientation].length).toBeGreaterThan(80);
        expect(card.advice[orientation].length).toBeGreaterThan(30);
      }
    }
  });

  it("summarizes a single card without a fake spread narrative", () => {
    const reading = composeReading(createReading("single", mulberry32(11)));
    const summary = summarizeReading(reading.entries);
    expect(summary).toContain("satu kartu");
    expect(summary).not.toContain("Bacaan bergerak dari");
  });
});
