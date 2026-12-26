"use client";

import { useEffect, useRef, useState } from "react";
import { sayInIsland } from "@/lib/island";

/** Availability as an iOS settings row. It can be switched off, but it won't stay off. */
export function OpenToggle({ note }: { note: string }) {
  const [on, setOn] = useState(true);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function flip() {
    if (!on) return;
    setOn(false);
    timer.current = window.setTimeout(() => { setOn(true); sayInIsland("Still open to iOS roles"); }, 700);
  }

  return (
    <button type="button" role="switch" aria-checked={on} onClick={flip} className="group flex min-h-14 items-center gap-4 text-left [--switch-on:var(--color-ink)]">
      <span aria-hidden className="switch" />
      <span>
        <span className="block font-semibold">Open to iOS roles</span>
        <span className="block">{note}</span>
      </span>
    </button>
  );
}
