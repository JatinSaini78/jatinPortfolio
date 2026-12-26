"use client";

import Image from "next/image";
import { useState, ViewTransition, type ReactNode } from "react";
import { animals, type AnimalId } from "@/lib/hydration";
import { HydraDemo } from "./HydraDemo";

/** HydraPet's section takes on the colour, and the promise, of whichever companion is chosen. */
export function CompanionStage({ title, summary, children }: { title: ReactNode; summary: string; children: ReactNode }) {
  const [animal, setAnimal] = useState<AnimalId>("dolphin");
  const name = animals[animal].name.toLowerCase();
  return (
    <article aria-labelledby="hydrapet-title" className="overflow-clip text-[#143245] transition-colors duration-700" style={{ backgroundColor: animals[animal].tint }}>
      <div className="wrap section-pad grid grid-cols-[minmax(0,1fr)] content-center gap-x-20 gap-y-9 lg:grid-cols-[1.35fr_1fr]">
        <div className="lg:self-end">
          {title}
          <p className="mt-6 text-2xl font-semibold">Drink water. Fill {/^[aeiou]/.test(name) ? "an" : "a"} {name}.</p>
          <p className="mt-3 max-w-xl text-lg">{summary}</p>
        </div>

        <fieldset>
          <legend className="text-lg font-semibold">Choose a companion</legend>
          <div className="mt-3 grid max-w-2xl grid-cols-6 gap-2 sm:gap-3">
            {(Object.keys(animals) as AnimalId[]).map((id) => (
              <label key={id} className="group relative cursor-pointer text-center font-medium">
                <input type="radio" name="companion" value={id} checked={animal === id} onChange={() => setAnimal(id)} className="peer absolute inset-0 z-10 cursor-pointer appearance-none opacity-0" />
                <span className="block overflow-hidden rounded-2xl ring-[#143245] transition-[box-shadow,scale] duration-300 group-active:scale-95 peer-checked:ring-3 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-[#143245] sm:rounded-3xl sm:peer-checked:ring-4">
                  <Image src={`/hydrapet/demo/${id}-scene.webp`} alt="" width={160} height={191} className="w-full transition-transform duration-500 group-hover:scale-105" />
                </span>
                <span className="mt-2 block text-[clamp(0.75rem,3.4vw,1.0625rem)] leading-tight">{animals[id].name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center justify-center lg:col-start-2 lg:row-span-3 lg:row-start-1">
          <ViewTransition name="phone-hydrapet" share="phone-morph" default="none">
            <div><HydraDemo animal={animal} pose={{ y: -0.42, x: 0.08, z: 0.03 }} className="[--phone-w:min(19.5rem,74vw)] lg:[--phone-w:min(20.5rem,calc((100svh-7.5rem)*0.474))]" /></div>
          </ViewTransition>
        </div>

        <div className="lg:self-start">{children}</div>
      </div>
    </article>
  );
}
