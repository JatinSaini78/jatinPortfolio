"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Screen } from "@/data/portfolio";
import { Phone, ScreenShot } from "./Phone";

export function Gallery({ screens, name, note }: { screens: Screen[]; name: string; note?: string }) {
  const rail = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { el.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);

  const move = (dir: number) => {
    const el = rail.current;
    el?.scrollBy({ left: dir * (el.firstElementChild?.nextElementSibling as HTMLElement).offsetWidth * 1.15, behavior: "smooth" });
  };

  const button = "grid h-14 w-14 place-items-center rounded-full shadow-[inset_0_0_0_2px_currentColor] transition-[background-color,color,opacity] enabled:hover:bg-(--fg) enabled:hover:text-(--bg) disabled:opacity-30";
  return (
    <div>
      <div className="wrap flex items-center justify-between gap-6 pb-5">
        <div>
          <h2 className="text-lead font-semibold">{name}, screen by screen</h2>
          {note && <p className="mt-1 max-w-xl opacity-80">{note}</p>}
        </div>
        <div className={`flex flex-none gap-3 ${edge.start && edge.end ? "invisible" : ""}`}>
          <button type="button" aria-label="Previous screens" disabled={edge.start} onClick={() => move(-1)} className={button}><ArrowLeft aria-hidden /></button>
          <button type="button" aria-label="More screens" disabled={edge.end} onClick={() => move(1)} className={button}><ArrowRight aria-hidden /></button>
        </div>
      </div>
      <ul ref={rail} tabIndex={0} aria-label={`${name} screens, scroll sideways`} className="flow flex snap-x snap-proximity scroll-pl-[4.5vw] gap-6 overflow-x-auto px-[max(1.25rem,4.5vw,calc((100vw-92rem)/2+4.5rem))] pb-10 pt-4 [scrollbar-width:none] sm:gap-10">
        {screens.map((screen) => (
          <li key={screen.src} className="flex-none snap-start">
            <figure>
              <Phone className="[--phone-w:min(18rem,68vw)]"><ScreenShot screen={screen} /></Phone>
              <figcaption className="mt-6 text-lg font-semibold">{screen.caption}{screen.top && <span className="font-normal opacity-75">, scroll it</span>}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
