import type * as Three from "@/three";

export type ThreeKit = typeof Three;
let kit: Promise<ThreeKit> | undefined;
let settled: Promise<void> | undefined;

/** The page loads, paints and answers taps first. 3D starts in the first quiet moment after that. */
const quiet = () => (settled ??= new Promise((done) => {
  const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(() => done(), { timeout: 1200 }) : setTimeout(done, 200));
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
}));

/** Scenes are built one at a time with a gap between them, so a tap never has to wait for them all. */
let line = Promise.resolve();
const turn = () => (line = line.then(() => new Promise((next) => setTimeout(next))));

const savingData = () => (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

/** Tells the styles to put away anything that only makes sense in 3D. */
const stayFlat = () => { document.documentElement.dataset.flat = ""; };

/**
 * Adds depth to an element once it is close to the screen. `build` gets the 3D code and returns its
 * own clean-up. If the browser can't draw 3D, or the visitor is saving data, nothing happens and the
 * flat HTML underneath stays as it is.
 */
export function deepen(el: Element | null, build: (three: ThreeKit) => () => void) {
  if (!el) return () => {};
  if (savingData()) { stayFlat(); return () => {}; }
  let undo: (() => void) | undefined;
  let gone = false;
  const sight = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    sight.disconnect();
    try {
      await quiet();
      if (gone) return;
      const three = await (kit ??= import("@/three"));
      await Promise.all([three.begin(), document.fonts.ready]);
      await turn();
      if (!gone) undo = build(three);
    } catch (reason) {
      stayFlat();
      console.info("Staying flat: 3D isn’t available here.", reason);
    }
  }, { rootMargin: "60% 0px" });
  sight.observe(el);
  return () => { gone = true; sight.disconnect(); undo?.(); };
}
