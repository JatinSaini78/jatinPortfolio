import type { AnimalId } from "./hydration";

/** What the visitor has poured so far, so the rest of the page can react to it. */
export interface Poured { animal: AnimalId; ml: number; full: boolean }
const EVENT = "hydra:pour";
let poured: Poured | null = null;

export function tellPour(animal: AnimalId, ml: number, full: boolean) {
  poured = { animal, ml: (poured?.animal === animal ? poured.ml : 0) + ml, full };
  window.dispatchEvent(new Event(EVENT));
}
export const lastPour = () => poured;
export function onPour(handler: () => void) {
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
