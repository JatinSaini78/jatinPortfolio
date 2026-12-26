"use client";

import { useEffect, useRef } from "react";
import { onPour } from "@/lib/pour";

const radii = [1180, 940, 710, 490, 280];

/**
 * The thumb-reach map every iOS designer knows, as a backdrop: easy to reach near the
 * corner, harder further out. It leans slightly with the pointer, and a drink poured in the
 * demo sends a ripple out through it.
 */
export function ReachArcs({ corner = "right" }: { corner?: "right" | "left" }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const stopListening = onPour(() => {
      const arcs = [...svg.querySelectorAll("circle")].reverse();
      arcs.forEach((arc, i) => arc.animate(
        [{ scale: 1, fillOpacity: 0.1 }, { scale: 1.07, fillOpacity: 0.3, offset: 0.35 }, { scale: 1, fillOpacity: 0.1 }],
        { duration: 900, delay: i * 90, easing: "cubic-bezier(.32,.72,0,1)" },
      ));
    });

    let frame = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        svg.style.setProperty("--px", String(e.clientX / window.innerWidth - 0.5));
        svg.style.setProperty("--py", String(e.clientY / window.innerHeight - 0.5));
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { stopListening(); window.removeEventListener("pointermove", move); cancelAnimationFrame(frame); };
  }, []);

  return (
    <svg ref={ref} aria-hidden viewBox="0 0 1200 1000" preserveAspectRatio={corner === "right" ? "xMaxYMax slice" : "xMinYMax slice"} className="pointer-events-none absolute inset-0 h-full w-full">
      <g transform={corner === "left" ? "translate(1200 0) scale(-1 1)" : undefined}>
        {radii.map((r, i) => (
          <g key={r} style={{ transform: `translate(calc(var(--px, 0) * ${(i + 1) * 9}px), calc(var(--py, 0) * ${(i + 1) * 9}px))`, transition: "transform 0.6s cubic-bezier(.32,.72,0,1)" }}>
            <circle className="arc" cx="1200" cy="1000" r={r} fill="var(--color-brand-shade)" fillOpacity={0.08} style={{ animationDelay: `${(radii.length - i) * 60}ms` }} />
          </g>
        ))}
      </g>
    </svg>
  );
}
