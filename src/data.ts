const core = [
  "Zielona herbata",
  "Owoc mango",
  "Trufla",
  "Czekoladowe marzenie",
  "Owoc pomarańczy",
  "Słodki arbuz",
  "Słodkie winogrona",
];
export const scents = [
  ...core,
  "Bambus",
  "Brzoskwinia",
  "Bukiet ziół",
  "Drzewo sandałowe",
  "Kwiat róży",
  "Lawenda",
  "Miód i mleko",
  "Morska bryza",
  "Świeża mięta",
  "Zielona figa",
];
export const families = [
  [
    "Sól do kąpieli",
    "Sole do kąpieli",
    "670 g",
    25,
    scents,
    "Kryształki soli do aromatycznej kąpieli. Wybierz spośród siedemnastu zapachów, od świeżej mięty po drzewo sandałowe.",
    "salt",
  ],
  [
    "Cukrowy peeling do ciała",
    "Peelingi",
    "500 g",
    109,
    core,
    "Cukrowa baza z olejem winogronowym i masłem shea. Ziarnista konsystencja do pielęgnacji ciała w siedmiu wersjach zapachowych.",
    "scrub",
  ],
  [
    "Masło do ciała",
    "Masła do ciała",
    "500 ml",
    129,
    core,
    "Masło shea i olej makadamia w kompozycji z kwasem hialuronowym, pantenolem oraz witaminami E i C.",
    "cream",
  ],
  [
    "Aromatyczna mgiełka do ciała",
    "Mgiełki",
    "150 ml",
    26,
    [...core.slice(0, 3), core[6]],
    "Lekka, zapachowa mgiełka z ekstraktem z owoców dzikiej róży i D-pantenolem.",
    "mist",
  ],
  [
    "Żel do mycia ciała",
    "Żele do mycia",
    "250 ml",
    32,
    core,
    "Żel do codziennego mycia ciała z ekstraktem z liści bambusa i pantenolem.",
    "leaf",
  ],
  [
    "Olej do masażu",
    "Oleje do masażu",
    "250 ml",
    49,
    core,
    "Zapachowy olej do masażu ciała. W kolekcji znajdziesz zarówno owocowe kompozycje, jak i nuty czekolady.",
    "oil",
  ],
  [
    "Krem do rąk",
    "Kremy do rąk",
    "125 ml",
    35,
    core.slice(0, 3),
    "Krem do pielęgnacji dłoni w trzech odsłonach zapachowych. Wybierz zieloną herbatę, mango lub truflę.",
    "cream",
  ],
] as const;
export const products = families.flatMap(
  ([name, cat, size, value, list, desc], f) =>
    list.map((s, i) => ({
      id: f + "-" + i,
      f,
      name,
      cat,
      size,
      s,
      desc,
      price: (f === 4 || f === 5) && i === 6 ? null : value,
      img:
        f === 0 && i === 8
          ? "peach"
          : f === 1 && i === 4
            ? "orange"
            : f === 0 && i === 0
              ? "salt"
              : f === 1 && i === 0
                ? "scrub"
                : f === 3
                  ? "mist"
                  : "note" + scents.indexOf(s),
    })),
);
export type Product = (typeof products)[number];
export const find = (id: string) => products.find((p) => p.id === id)!;
export type Cart = Record<string, number>;
export const total = (cart: Cart) =>
  Object.entries(cart).reduce<number | null>((a, [id, n]) => {
    const price = find(id).price;
    return price === null || a === null ? null : a + n * price;
  }, 0);
export const money = (n: number | null) =>
  n === null ? "Cena do potwierdzenia" : n.toFixed(2).replace(".", ",") + " zł";
export const clean = (v: string) =>
  v
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ł", "l")
    .trim();
