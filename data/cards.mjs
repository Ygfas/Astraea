import { cardSources } from "./card-sources.mjs";
import { meanings } from "./meanings/index.mjs";

export const cards = cardSources.map((card) => {
  const meaning = meanings[card.id];
  if (!meaning) {
    throw new Error(`Missing meaning for ${card.id}`);
  }
  return {
    ...card,
    image: `/cards/${card.slug}.webp`,
    ...meaning,
  };
});

export const cardById = Object.fromEntries(cards.map((card) => [card.id, card]));

export const majorArcana = cards.filter((card) => card.arcana === "major");

export const minorArcana = cards.filter((card) => card.arcana === "minor");

export const suits = {
  cups: { name: "Cups", nameId: "Piala", element: "Air" },
  pentacles: { name: "Pentacles", nameId: "Koin", element: "Bumi" },
  swords: { name: "Swords", nameId: "Pedang", element: "Udara" },
  wands: { name: "Wands", nameId: "Tongkat", element: "Api" },
};

export default cards;
