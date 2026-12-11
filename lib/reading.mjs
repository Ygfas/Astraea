import { cards } from "../data/cards.mjs";
import { spreadById, defaultSpreadId } from "../data/spreads.mjs";
import { shuffle, systemRandom } from "./random.mjs";

export const ORIENTATIONS = ["upright", "reversed"];

export const ORIENTATION_LABELS = {
  upright: "Tegak",
  reversed: "Terbalik",
};

export const ELEMENT_NOTES = {
  Air: "perasaan, relasi, dan hal yang sulit dijelaskan dengan angka",
  Bumi: "kerja, tubuh, uang, dan hal yang bisa dipegang",
  Udara: "pikiran, komunikasi, dan keputusan yang perlu kejelasan",
  Api: "energi, tindakan, dan keinginan untuk bergerak",
};

export function createShuffledDeck(random = systemRandom) {
  return shuffle(cards, random);
}

export function drawOrientation(random = systemRandom) {
  return random() < 0.5 ? "upright" : "reversed";
}

export function createReading(spreadId = defaultSpreadId, random = systemRandom) {
  const spread = spreadById[spreadId];
  if (!spread) {
    throw new Error(`Unknown spread: ${spreadId}`);
  }

  const deck = createShuffledDeck(random);
  const draws = spread.positions.map((position, index) => ({
    card: deck[index],
    orientation: drawOrientation(random),
    position,
  }));

  return {
    id: `reading-${Date.now().toString(36)}`,
    spreadId: spread.id,
    spread,
    draws,
    deck: deck.slice(spread.count),
    createdAt: new Date().toISOString(),
  };
}

export function keywordsFor(draw) {
  return draw.card.keywords[draw.orientation];
}

export function meaningFor(draw) {
  return draw.card.meaning[draw.orientation];
}

export function adviceFor(draw) {
  return draw.card.advice[draw.orientation];
}

export function makeEntry(draw) {
  const orientationLabel = ORIENTATION_LABELS[draw.orientation];
  return {
    ...draw,
    orientationLabel,
    keywords: keywordsFor(draw),
    meaning: meaningFor(draw),
    advice: adviceFor(draw),
    reflection: draw.position.prompt,
    lead: `Di posisi ${draw.position.label}, ${draw.card.name} muncul ${orientationLabel.toLowerCase()}.`,
  };
}

function dominantSuit(entries) {
  const counts = new Map();
  for (const entry of entries) {
    if (entry.card.arcana === "minor" && entry.card.suit) {
      counts.set(entry.card.suit, (counts.get(entry.card.suit) ?? 0) + 1);
    }
  }
  let winner = null;
  let highest = 0;
  for (const [suit, count] of counts) {
    if (count > highest) {
      winner = suit;
      highest = count;
    }
  }
  return winner ? { suit: winner, count: highest } : null;
}

export function summarizeReading(entries) {
  if (!entries.length) return "";

  const total = entries.length;
  const majorCount = entries.filter((entry) => entry.card.arcana === "major").length;
  const reversedCount = entries.filter(
    (entry) => entry.orientation === "reversed",
  ).length;
  const firstKeyword = entries[0].keywords[0];
  const lastKeyword = entries[entries.length - 1].keywords[0];
  const sentences = [];

  if (total === 1) {
    sentences.push(`Bacaan satu kartu ini berpusat pada ${firstKeyword}.`);
  } else {
    const ratio = majorCount / total;
    if (majorCount >= 3 || ratio >= 0.6) {
      sentences.push(
        "Kartu Major mendominasi bacaan ini. Yang sedang kamu hadapi terasa lebih besar dari rutinitas harian, dan mungkin menyentuh cara kamu memandang diri sendiri.",
      );
    } else if (majorCount === 0) {
      sentences.push(
        "Semua kartu berasal dari Arcana Minor. Persoalan ini dekat dengan hal sehari-hari dan bisa berubah lewat langkah kecil yang konsisten.",
      );
    } else {
      sentences.push(
        "Kartu Major dan Minor bercampur. Ada tema besar yang bekerja melalui hal-hal praktis, bukan di luar kehidupanmu.",
      );
    }
    sentences.push(
      `Bacaan bergerak dari ${firstKeyword} menuju ${lastKeyword}.`,
    );
  }

  const dominant = dominantSuit(entries);
  if (dominant) {
    const element = entries.find(
      (entry) => entry.card.suit === dominant.suit,
    )?.card.element;
    const note = ELEMENT_NOTES[element] ?? "hal yang sedang kamu jalani";
    sentences.push(
      `Unsur ${element} muncul paling sering. Perhatikan ${note}.`,
    );
  } else {
    sentences.push(
      "Tidak ada suit Minor yang mendominasi. Kartu Major membawa tema yang lebih luas dan personal.",
    );
  }

  if (total > 1) {
    if (reversedCount === 0) {
      sentences.push(
        "Semua kartu tegak. Energinya cukup langsung, tetapi tetap perlu kamu terjemahkan menjadi tindakan.",
      );
    } else if (reversedCount > total / 2) {
      sentences.push(
        "Kartu terbalik lebih banyak. Ini bukan pertanda buruk; banyak energi yang belum menemukan bentuk dan perlu diarahkan ulang.",
      );
    } else {
      sentences.push(
        "Sebagian kartu terbalik. Ada hal yang perlu dilihat dari dalam sebelum kamu bergerak ke luar.",
      );
    }
  } else if (entries[0].orientation === "reversed") {
    sentences.push(
      "Kartu ini terbalik. Energinya bergerak ke dalam; beri waktu sebelum mengambil keputusan besar.",
    );
  }

  return sentences.join(" ");
}

export function composeReading(reading) {
  const entries = reading.draws.map(makeEntry);
  return {
    ...reading,
    entries,
    summary: summarizeReading(entries),
  };
}

export function formatReading(reading, mode = "full") {
  const composed = reading.entries ? reading : composeReading(reading);
  const dateLabel = new Date(composed.createdAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  if (mode === "brief") {
    const brief = [
      "ASTRAEA",
      `${composed.spread.name} · ${dateLabel}`,
      "",
    ];
    for (const entry of composed.entries) {
      brief.push(
        `${entry.position.label}: ${entry.card.name} (${entry.orientationLabel}) · ${entry.keywords.join(", ")}`,
      );
    }
    brief.push("", `Benang merah: ${composed.summary}`);
    return brief.join("\n");
  }

  const lines = [
    "ASTRAEA",
    `${composed.spread.name} · ${dateLabel}`,
    "",
  ];

  for (const entry of composed.entries) {
    lines.push(
      `${entry.position.label} · ${entry.card.name} (${entry.orientationLabel})`,
    );
    lines.push(`Kata kunci: ${entry.keywords.join(", ")}`);
    lines.push(entry.meaning);
    lines.push(`Saran: ${entry.advice}`);
    lines.push("");
  }

  lines.push("Benang merah");
  lines.push(composed.summary);
  lines.push("");
  lines.push("Bacaan ini untuk refleksi, bukan kepastian masa depan.");

  return lines.join("\n");
}

export function serializeReading(reading) {
  const composed = reading.entries ? reading : composeReading(reading);
  return {
    id: composed.id,
    spreadId: composed.spreadId,
    spreadName: composed.spread.name,
    createdAt: composed.createdAt,
    draws: composed.entries.map((entry) => ({
      cardId: entry.card.id,
      orientation: entry.orientation,
      positionId: entry.position.id,
    })),
  };
}

export function getReadingProgress(reading, pickedCount) {
  return {
    picked: pickedCount,
    total: reading.spread.count,
    remaining: Math.max(reading.spread.count - pickedCount, 0),
  };
}

export function restoreReading(serialized) {
  if (!serialized?.spreadId || !Array.isArray(serialized.draws)) {
    return null;
  }
  const spread = spreadById[serialized.spreadId];
  if (!spread) return null;

  const draws = serialized.draws.map((draw) => {
    const card = cards.find((item) => item.id === draw.cardId);
    const position = spread.positions.find(
      (item) => item.id === draw.positionId,
    );
    if (!card || !position) return null;
    return {
      card,
      orientation:
        draw.orientation === "reversed" ? "reversed" : "upright",
      position,
    };
  });

  if (draws.some((draw) => !draw) || draws.length !== spread.count) {
    return null;
  }

  return composeReading({
    id: serialized.id ?? `reading-${Date.now().toString(36)}`,
    spreadId: spread.id,
    spread,
    draws,
    deck: [],
    createdAt: serialized.createdAt ?? new Date().toISOString(),
  });
}

export default composeReading;
