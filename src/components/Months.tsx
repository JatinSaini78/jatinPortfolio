"use client";

import { useEffect, useRef } from "react";
import { deepen } from "@/lib/depth";

export interface Month { letter: string; now: boolean }

/** One key for each month of work, newest first. */
export function Months({ months }: { months: Month[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => deepen(canvas.current, (three) => {
    const { stage, leave } = three.join(canvas.current!, { distance: 1500, shadow: { tone: "ink", strength: 0.24, depth: 2 } });
    const el = row.current!;
    const keys = new three.MonthKeys(stage, [...el.children] as HTMLElement[]);
    const show = (on: boolean) => { el.toggleAttribute("data-solid", on); };
    stage.reveal([keys.row], show);
    return () => { stage.forget(show); keys.leave(); leave(); };
  }), []);

  return (
    <div aria-hidden className="relative">
      <canvas ref={canvas} className="pointer-events-none absolute -inset-x-10 -inset-y-14 h-[calc(100%+7rem)] w-[calc(100%+5rem)] max-w-none" />
      <div ref={row} className="months grid gap-1 sm:gap-1.5" style={{ gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))` }}>
        {months.map((month, i) => (
          <span key={i} data-letter={month.letter} data-kind={month.now ? "now" : "then"}
            className={`display grid h-14 place-items-center rounded-md text-[clamp(0.6rem,1.9vw,1.75rem)] sm:h-20 sm:rounded-xl lg:h-24 ${month.now ? "bg-brand text-on-brand" : "bg-ink text-brand-light"}`}>{month.letter}</span>
        ))}
      </div>
    </div>
  );
}
