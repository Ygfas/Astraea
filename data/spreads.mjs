export const spreads = [
  {
    id: "single",
    count: 1,
    name: "Satu Kartu",
    eyebrow: "Fokus",
    description:
      "Satu kartu untuk melihat apa yang paling perlu kamu perhatikan sekarang.",
    positions: [
      {
        id: "focus",
        label: "Inti",
        prompt: "Apa yang perlu kamu lihat sekarang?",
      },
    ],
  },
  {
    id: "three",
    count: 3,
    name: "Tiga Kartu",
    eyebrow: "Alur",
    description:
      "Masa lalu, masa kini, dan arah yang sedang terbentuk. Pilihan yang tenang untuk membaca cerita.",
    positions: [
      {
        id: "past",
        label: "Masa Lalu",
        prompt: "Apa yang masih memengaruhi pilihanmu?",
      },
      {
        id: "present",
        label: "Masa Kini",
        prompt: "Apa yang sedang meminta perhatian?",
      },
      {
        id: "future",
        label: "Masa Depan",
        prompt: "Apa yang perlu kamu siapkan?",
      },
    ],
  },
  {
    id: "four",
    count: 4,
    name: "Empat Kartu",
    eyebrow: "Situasi",
    description:
      "Situasi, tantangan, saran, dan arah hasil. Untuk persoalan yang ingin kamu lihat dari beberapa sisi.",
    positions: [
      {
        id: "situation",
        label: "Situasi",
        prompt: "Apa yang sebenarnya sedang terjadi?",
      },
      {
        id: "challenge",
        label: "Tantangan",
        prompt: "Apa yang membuatnya sulit?",
      },
      {
        id: "advice",
        label: "Saran",
        prompt: "Apa yang bisa kamu lakukan?",
      },
      {
        id: "outcome",
        label: "Hasil",
        prompt: "Ke arah mana ini cenderung bergerak?",
      },
    ],
  },
  {
    id: "five",
    count: 5,
    name: "Lima Kartu",
    eyebrow: "Perspektif",
    description:
      "Situasi, rintangan, masa lalu, masa depan, dan hasil. Bacaan yang lebih luas untuk keputusan besar.",
    positions: [
      {
        id: "situation",
        label: "Situasi",
        prompt: "Apa yang sedang terjadi?",
      },
      {
        id: "obstacle",
        label: "Rintangan",
        prompt: "Apa yang menghalangi?",
      },
      {
        id: "past",
        label: "Masa Lalu",
        prompt: "Apa yang masih membekas?",
      },
      {
        id: "future",
        label: "Masa Depan",
        prompt: "Apa yang sedang menuju ke arahmu?",
      },
      {
        id: "outcome",
        label: "Hasil",
        prompt: "Apa yang perlu kamu pahami dari arah ini?",
      },
    ],
  },
];

export const spreadById = Object.fromEntries(
  spreads.map((spread) => [spread.id, spread]),
);

export const defaultSpreadId = "three";

export default spreads;
