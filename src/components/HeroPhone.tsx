"use client";

import { useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import type { HeldPhone } from "@/three/phone";
import { HydraDemo } from "./HydraDemo";

const pose = { x: 0.13, y: -0.84, z: 0.06, lift: 60 };

/** The hero's phone: the camel on the front, a name on the back, and a button to see both. */
export function HeroPhone({ title, lines, caption }: { title: string; lines: string[]; caption: string }) {
  const phone = useRef<HeldPhone>(null);
  const [back, setBack] = useState(false);

  return (
    <figure className="hero-phone relative z-20 mx-auto flex flex-col items-center lg:ml-0 lg:mr-7">
      <HydraDemo eager held={phone} pose={pose} print={{ title, lines }} className="[--phone-w:min(19rem,74vw)] lg:[--phone-w:min(20.5rem,calc((100svh-15.5rem)*0.474))]" />
      <figcaption className="mt-9 max-w-80 text-center font-medium">{caption}</figcaption>
      <button type="button" onClick={() => { phone.current?.flip(); setBack(phone.current?.showsBack ?? false); }}
        className="turn-phone link tap mt-1 inline-flex items-center gap-2 font-semibold">
        <RefreshCw aria-hidden size={18} /> {back ? "Turn it back" : "Turn it over"}
      </button>
    </figure>
  );
}
