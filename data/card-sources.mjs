const majorNames = [
  ["00", "The Fool", "Sang Bodoh", "Air"],
  ["01", "The Magician", "Sang Pesulap", "Air"],
  ["02", "The High Priestess", "Pendeta Agung", "Air"],
  ["03", "The Empress", "Sang Permaisuri", "Bumi"],
  ["04", "The Emperor", "Sang Kaisar", "Api"],
  ["05", "The Hierophant", "Sang Hierofan", "Bumi"],
  ["06", "The Lovers", "Sang Kekasih", "Air"],
  ["07", "The Chariot", "Kereta Perang", "Air"],
  ["08", "Strength", "Kekuatan", "Api"],
  ["09", "The Hermit", "Sang Pertapa", "Bumi"],
  ["10", "Wheel of Fortune", "Roda Keberuntungan", "Api"],
  ["11", "Justice", "Keadilan", "Udara"],
  ["12", "The Hanged Man", "Sang Penggantung", "Air"],
  ["13", "Death", "Kematian", "Air"],
  ["14", "Temperance", "Kesederhanaan", "Api"],
  ["15", "The Devil", "Sang Iblis", "Bumi"],
  ["16", "The Tower", "Menara", "Api"],
  ["17", "The Star", "Bintang", "Udara"],
  ["18", "The Moon", "Bulan", "Air"],
  ["19", "The Sun", "Matahari", "Api"],
  ["20", "Judgement", "Kebangkitan", "Api"],
  ["21", "The World", "Dunia", "Bumi"],
];

const majors = majorNames.map(([number, name, nameId, element]) => {
  const slugName = name
    .toLowerCase()
    .replace(/^the\s+/, "")
    .replace(/[^a-z0-9]+/g, "-");
  return {
    id: `major-${number}`,
    slug: `major-${number}-${slugName}`,
    name,
    nameId,
    arcana: "major",
    suit: null,
    rank: number,
    element,
    source: `RWS Tarot 1910 - ${number} ${name}.png`,
  };
});

const suits = {
  cups: { label: "Cups", nameId: "Piala", element: "Air" },
  pentacles: { label: "Pentacles", nameId: "Koin", element: "Bumi" },
  swords: { label: "Swords", nameId: "Pedang", element: "Udara" },
  wands: { label: "Wands", nameId: "Tongkat", element: "Api" },
};

const ranks = [
  ["01", "Ace", "As", "Ace"],
  ["02", "Two", "Dua", null],
  ["03", "Three", "Tiga", null],
  ["04", "Four", "Empat", null],
  ["05", "Five", "Lima", null],
  ["06", "Six", "Enam", null],
  ["07", "Seven", "Tujuh", null],
  ["08", "Eight", "Delapan", null],
  ["09", "Nine", "Sembilan", null],
  ["10", "Ten", "Sepuluh", null],
  ["11", "Page", "Pemuda", "Page"],
  ["12", "Knight", "Ksatria", "Knight"],
  ["13", "Queen", "Ratu", "Queen"],
  ["14", "King", "Raja", "King"],
];

const minors = Object.entries(suits).flatMap(([suit, meta]) =>
  ranks.map(([number, name, nameId, court]) => {
    const sourceSuffix = court ? ` ${number} (${court})` : ` ${number}`;
    const slugNumber =
      number === "01" ? "01-ace" : `${number}-${name.toLowerCase()}`;
    return {
      id: `${suit}-${number}`,
      slug: `${suit}-${slugNumber}`,
      name: `${name} of ${meta.label}`,
      nameId: `${nameId} ${meta.nameId}`,
      arcana: "minor",
      suit,
      rank: name.toLowerCase(),
      element: meta.element,
      source: `RWS Tarot 1910 - ${meta.label}${sourceSuffix}.png`,
    };
  }),
);

export const cardSources = [...majors, ...minors];

export default cardSources;
