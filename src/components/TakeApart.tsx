"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Screen } from "@/data/portfolio";
import { deepen } from "@/lib/depth";
import type { Apart, Piece } from "@/three/apart";

/** LKChip and LKIconButton appear more than once: the same component, used again. */
const pieces: Piece[] = [
  { name: "LKIconButton", box: [58.2, 8, 10.9, 5.05], round: 5.4, level: 2, under: "#4b3e78" },
  { name: "LKIconButton", box: [71, 7.5, 12.3, 5.55], round: 5.4, level: 2, under: "#4f4180" },
  { name: "LKAvatar", box: [84.1, 8, 10.9, 5.05], round: 3.2, level: 2.6, under: "#554588" },
  { name: "LKSearchButton", box: [5, 25.9, 90, 5.5], round: 6, level: 1.5, under: "#1a1430" },
  { name: "LKChip", box: [5, 35.5, 17.6, 4.2], round: 4.5, level: 2.2, under: "#07050c" },
  { name: "LKChip", box: [24.5, 35.5, 23.9, 4.2], round: 4.5, level: 2.2, under: "#07050c" },
  { name: "LKChip", box: [50.4, 35.5, 29.8, 4.2], round: 4.5, level: 2.2, under: "#07050c" },
  { name: "LKChip", box: [82, 35.5, 18, 4.2], round: 4.5, level: 2.2, under: "#07050c" },
  { name: "SectionHeader", box: [5, 44.6, 90, 3.6], round: 1, level: 0.9, under: "#030303" },
  { name: "PlanCard", box: [5, 50.6, 90, 49.4], round: 7.5, level: 1.2, under: "#050505" },
  { name: "LKTabBar", box: [5, 87.8, 90, 7.4], round: 8, level: 3, under: "#131315" },
];
const names = [...new Set(pieces.map((p) => p.name))];
const jobs: Record<string, string> = {
  LKIconButton: "Map and activity", LKAvatar: "Your profile", LKSearchButton: "Search and filters", LKChip: "Used four times here",
  SectionHeader: "A title and See all", PlanCard: "The plan itself", LKTabBar: "Always on top",
};

/** Pull a real Linkle screen apart into the components it is built from. */
export function TakeApart({ screen }: { screen: Screen }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const live = useRef<Apart>(null);
  const grip = useRef<{ x: number; from: number } | null>(null);
  const [spread, setSpread] = useState(70);
  const [chosen, setChosen] = useState("");
  const [solid, setSolid] = useState(false);

  useEffect(() => deepen(canvas.current, (three) => {
    const { stage, leave } = three.join(canvas.current!, { distance: 1700, shadow: null });
    let apart: Apart | undefined;
    let gone = false;
    const show = (on: boolean) => setSolid(on);
    const img = image.current!;
    img.loading = "eager";
    img.decode().then(() => {
      if (gone) return;
      live.current = apart = new three.Apart(stage, slot.current!, img, pieces, "#ff7ac9");
      stage.reveal([apart.all], show);
    }, () => {});
    return () => { gone = true; live.current = null; stage.forget(show); apart?.leave(); leave(); };
  }), []);

  useEffect(() => { live.current?.update({ spread: spread / 100, chosen }); }, [spread, chosen, solid]);

  return (
    <div className="grid items-center gap-x-16 lg:grid-cols-[1.25fr_1fr]" data-apart={solid || undefined}>
      <div className="lg:col-start-2 lg:self-end">
        <h2 className="display text-heading text-(--accent)">One screen, seven components</h2>
        <p className="mt-5 text-lead opacity-85">This is Linkle’s Discover screen, cut along its real seams. All 104 screens are put together from 29 shared components like these.</p>
      </div>
      <div className="relative flex touch-pan-y justify-center py-8 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:py-16"
        onPointerDown={(e) => { grip.current = { x: e.clientX, from: live.current?.dragged ?? 0 }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { const g = grip.current; if (g) live.current?.update({ dragged: Math.max(-0.7, Math.min(1.5, g.from + (e.clientX - g.x) / 260)) }); }}
        onPointerUp={() => { grip.current = null; }} onPointerCancel={() => { grip.current = null; }}>
        <canvas ref={canvas} aria-hidden className="pointer-events-none absolute -inset-x-6 -inset-y-10 h-[calc(100%+5rem)] w-[calc(100%+3rem)] max-w-none" />
        <div ref={slot} className="apart-flat relative w-[min(20rem,62vw)] overflow-hidden rounded-[2.7rem]">
          <Image ref={image} src={screen.src} alt={screen.alt} width={screen.w} height={screen.h} sizes="24rem" className="h-auto w-full" draggable={false} />
        </div>
      </div>
      <div className="lg:col-start-2 lg:self-start">
        <label className="apart-control block lg:mt-7 font-semibold">
          Pull it apart
          <input type="range" min={0} max={100} value={spread} onChange={(e) => setSpread(Number(e.target.value))} aria-valuetext={`${spread} percent apart`} className="range mt-1" />
        </label>
        <ul className="mt-5 border-t border-current/15" onPointerLeave={() => setChosen("")}>
          {names.map((name) => (
            <li key={name} className="border-b border-current/15">
              <button type="button" aria-pressed={chosen === name} onClick={() => setChosen(name)} onFocus={() => setChosen(name)} onBlur={() => setChosen("")}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") setChosen(name); }}
                className="flex min-h-12 w-full items-center justify-between gap-4 text-left text-lg transition-colors aria-pressed:text-(--accent)">
                <code className="font-sans font-semibold">{name}</code><span className="opacity-80">{jobs[name]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
