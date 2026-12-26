"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { deepen } from "@/lib/depth";
import { onPour, lastPour } from "@/lib/pour";
import { SceneContext } from "./Phone3D";

const options = { distance: 1600, shadow: { tone: "brand-shade", strength: 0.42, depth: 46 } };

/** One stage for a whole section, so a phone can cast its shadow on the thick letters behind it. */
export function HeroScene({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => deepen(canvas.current, (three) => {
    const { stage, leave } = three.join(canvas.current!, options);
    const section = canvas.current!.parentElement!;
    const heading = section.querySelector<HTMLElement>("[data-letters]")!;
    const undo: (() => void)[] = [leave];
    let gone = false;
    three.cutLetters(heading.textContent ?? "").then(() => {
      if (gone) return;
      const lettering = new three.Lettering(stage, heading);
      const show = (on: boolean) => heading.toggleAttribute("data-solid", on);
      stage.reveal([lettering.group], show);
      undo.push(() => { stage.forget(show); lettering.leave(); });
      // A drink poured in the demo sends a push out through the letters.
      undo.push(onPour(() => {
        const box = section.querySelector(".phone-3d")?.getBoundingClientRect();
        if (box && stage.visible) lettering.ripple(box.left + box.width / 2, box.top + box.height / 2, lastPour()?.full ? 1.3 : 0.8);
      }));
    }, () => { /* A letter without an outline: the flat headline stays. */ });
    return () => { gone = true; undo.reverse().forEach((f) => f()); };
  }), []);

  const scene = useMemo(() => ({ canvas, options }), []);
  return (
    <>
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
      <SceneContext value={scene}>{children}</SceneContext>
    </>
  );
}
