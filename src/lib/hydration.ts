/**
 * The rules behind the HydraPet demo, ported from the app's Swift source:
 * DrinkType.hydrationCoefficient, Animal.goalML and FillGeometry/FillProfile.
 */
export const drinks = {
  water: { name: "Water", weight: 1, color: "#4db8d4" },
  juice: { name: "Juice", weight: 0.8, color: "#ff9a3c" },
  milk: { name: "Milk", weight: 1.5, color: "#ffffff" },
  icetea: { name: "Ice Tea", weight: 0.7, color: "#c8956c" },
  coffee: { name: "Coffee", weight: 0.5, color: "#6b3f1f" },
  lemonade: { name: "Lemonade", weight: 0.6, color: "#f7d64a" },
} as const;
export type Drink = keyof typeof drinks;

export const animals = {
  camel: { name: "Camel", goal: 2600, ratio: 707 / 729, size: 74, backdrop: "/hydrapet/demo/bg_desert.webp", tint: "#e8b26a" },
  turtle: { name: "Turtle", goal: 2000, ratio: 1035 / 585, size: 86, backdrop: "/hydrapet/demo/bg_pond.webp", tint: "#8fd0c4" },
  owl: { name: "Owl", goal: 1900, ratio: 580 / 791, size: 54, backdrop: "linear-gradient(#cfe6d2, #6fae8a 62%, #4c8f74)", tint: "#a5cfae" },
  dolphin: { name: "Dolphin", goal: 2200, ratio: 612 / 736, size: 62, backdrop: "linear-gradient(#e2f5ff, #7fd0f7 58%, #2ea9e6)", tint: "#a6dcf5" },
  panda: { name: "Panda", goal: 2100, ratio: 735 / 800, size: 68, backdrop: "linear-gradient(#e9f6df, #a9d487 60%, #6da54b)", tint: "#c0dfa4" },
  cheetah: { name: "Cheetah", goal: 2500, ratio: 998 / 894, size: 76, backdrop: "linear-gradient(#ffe9c2, #f6bd66 60%, #db8a34)", tint: "#f3c987" },
} as const;
export type AnimalId = keyof typeof animals;

export interface Log { drink: Drink; ml: number }

export const hydrationScore = (logs: Log[]) => logs.reduce((sum, l) => sum + l.ml * drinks[l.drink].weight, 0);

/** Drinks grouped by type, largest first, each as a share of the goal. */
export function layers(logs: Log[], goal: number) {
  const byDrink = new Map<Drink, number>();
  for (const l of logs) byDrink.set(l.drink, (byDrink.get(l.drink) ?? 0) + l.ml * drinks[l.drink].weight);
  return [...byDrink].map(([drink, score]) => ({ drink, share: score / goal })).sort((a, b) => b.share - a.share);
}

/** Share of the body below each row, bottom first, so liquid fills by area and not by height. */
export type FillProfile = number[];
export const linearProfile: FillProfile = [0, 1];

export function profileFromImage(image: HTMLImageElement, rows = 96, cols = 64): FillProfile {
  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return linearProfile;
  ctx.drawImage(image, 0, 0, cols, rows);
  const { data } = ctx.getImageData(0, 0, cols, rows);
  const shares = [0];
  for (let row = rows - 1; row >= 0; row--) {
    let covered = 0;
    for (let col = 0; col < cols; col++) covered += data[(row * cols + col) * 4 + 3];
    shares.push(shares[shares.length - 1] + covered);
  }
  const total = shares[shares.length - 1];
  return total ? shares.map((s) => s / total) : linearProfile;
}

/** The height (0 to 1) liquid reaches when it covers `area` of the body. */
export function heightForArea(profile: FillProfile, area: number) {
  if (area <= 0) return 0;
  const rows = profile.length - 1;
  for (let i = 0; i < rows; i++) {
    if (profile[i + 1] >= area && profile[i + 1] > profile[i]) {
      return (i + (area - profile[i]) / (profile[i + 1] - profile[i])) / rows;
    }
  }
  return 1;
}
