"use client";

import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import type { Screen } from "@/data/portfolio";
import { deepen } from "@/lib/depth";
import type { Finish, HeldPhone } from "@/three/phone";
import { Phone, ScreenShot } from "./Phone";
import { Phone3D, SceneContext } from "./Phone3D";

const options = { distance: 1700, shadow: null };

/** The case study's opening: one phone in front, and the app's next screens standing behind it. */
export function Deck({ front, behind, finish, children }: { front: Screen; behind: Screen[]; finish: Finish; children?: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const others = useRef<HTMLDivElement>(null);
  const scene = useMemo(() => ({ canvas, options }), []);

  useEffect(() => deepen(canvas.current, (three) => {
    const { stage, leave } = three.join(canvas.current!, options);
    const box = others.current!;
    const phones: HeldPhone[] = [];
    let gone = false;
    const show = (on: boolean) => box.toggleAttribute("data-solid", on);
    const slots = [...box.querySelectorAll<HTMLElement>(".phone")];
    Promise.all(slots.map((el) => three.photograph(el.querySelector<HTMLElement>(".phone-screen")!))).then((pictures) => {
      if (gone) return;
      pictures.forEach((texture, i) => phones.push(new three.HeldPhone(stage, slots[i], { finish, texture, pose: { x: 0.05, y: -0.5 - i * 0.08, z: 0.02, lift: -190 * (i + 1) } })));
      stage.reveal(phones.map((p) => p.group), show);
    });
    return () => { gone = true; stage.forget(show); phones.forEach((p) => p.leave()); leave(); };
  }), [finish]);

  return (
    <div className="relative isolate w-fit [--phone-w:min(20rem,70vw)] lg:[--phone-w:min(20rem,calc((100svh-11rem)*0.474))]">
      <canvas ref={canvas} aria-hidden className="deck-canvas pointer-events-none absolute" />
      <div ref={others} aria-hidden>
        {behind.map((screen, i) => (
          <div key={screen.src} className="deck absolute inset-0" style={{ "--n": i + 1, zIndex: -i - 1 } as CSSProperties}>
            <Phone><ScreenShot screen={screen} still /></Phone>
          </div>
        ))}
      </div>
      <SceneContext value={scene}>
        <Phone3D finish={finish} pose={{ x: 0.05, y: -0.42, z: 0.02, lift: 30 }}><ScreenShot screen={front} eager /></Phone3D>
      </SceneContext>
      {children}
    </div>
  );
}
