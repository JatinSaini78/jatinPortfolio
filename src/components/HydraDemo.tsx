"use client";

import { useEffect, useId, useMemo, useRef, useState, type RefObject } from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { RotateCcw } from "lucide-react";
import { animals, drinks, heightForArea, hydrationScore, layers, linearProfile, profileFromImage, type AnimalId, type Drink, type FillProfile, type Log } from "@/lib/hydration";
import { serif } from "@/lib/fonts";
import { tellPour } from "@/lib/pour";
import type { Finish, HeldPhone, Pose } from "@/three/phone";
import { Phone3D } from "./Phone3D";
import { StatusBar } from "./StatusBar";

/** Same constants as AppMotion.fillSpring in the app. */
const fillSpring = { type: "spring", mass: 1, stiffness: 180, damping: 18.78 } as const;
const GLASS = 250;
const confettiColors = ["#4db8d4", "#f4a942", "#f07b6b", "#7bbf7a", "#ffffff"];

const startFor = (id: AnimalId): Log[] => {
  const goal = animals[id].goal;
  const juice: Log = { drink: "juice", ml: 250 };
  // Leave the visitor three or four glasses from the goal.
  return [{ drink: "water", ml: Math.floor((goal - 200 - 750) / 50) * 50 }, juice];
};

interface Props {
  animal?: AnimalId;
  className?: string;
  eager?: boolean;
  finish?: Finish;
  pose?: Partial<Pose>;
  held?: RefObject<HeldPhone | null>;
  print?: { title: string; lines: string[] };
}

export function HydraDemo({ animal: id = "camel", className, eager = false, finish = "orange", pose, held, print }: Props) {
  const own = useRef<HeldPhone>(null);
  const phone = held ?? own;
  const animal = animals[id];
  const reduceMotion = useReducedMotion();
  const group = useId();
  const [logs, setLogs] = useState<Log[]>(() => startFor(id));
  const [drink, setDrink] = useState<Drink>("water");
  const [profile, setProfile] = useState<FillProfile>(linearProfile);
  const [party, setParty] = useState(0);
  const [shownAnimal, setShownAnimal] = useState(id);

  if (shownAnimal !== id) {
    setShownAnimal(id);
    setLogs(startFor(id));
    setParty(0);
  }

  const artwork = `/hydrapet/demo/${id}.webp`;
  useEffect(() => {
    let current = true;
    const image = new window.Image();
    image.onload = () => current && setProfile(profileFromImage(image));
    image.src = artwork;
    return () => { current = false; };
  }, [artwork]);

  const score = hydrationScore(logs);
  const percent = Math.min(100, Math.round((score / animal.goal) * 100));
  const full = percent >= 100;

  const bands = useMemo(() => {
    const parts = layers(logs, animal.goal);
    const total = parts.reduce((s, p) => s + p.share, 0);
    const scale = total > 1 ? 1 / total : 1;
    let area = 0;
    let reached = 0;
    return parts.map(({ drink: d, share }) => {
      area += share * scale;
      const top = heightForArea(profile, Math.min(area, 1));
      const band = { drink: d, from: reached, height: Math.max(0.012, top - reached) };
      reached += band.height;
      return band;
    });
  }, [logs, animal.goal, profile]);

  function pour() {
    if (full) return;
    const next = [...logs, { drink, ml: GLASS }];
    setLogs(next);
    const met = hydrationScore(next) >= animal.goal;
    if (met) setParty((n) => n + 1);
    tellPour(id, GLASS, met);
    phone.current?.splash(drinks[drink].color, met ? 80 : 32);
  }

  const mask = `url(${artwork}) center / contain no-repeat`;
  const isImage = animal.backdrop.startsWith("/");

  return (
    <Phone3D className={className} finish={finish} pose={pose} held={phone} print={print} splashes>
      <div className="flex h-full flex-col bg-[#fefbf6] text-[#2c2c2c]" role="group" aria-label="HydraPet, a working demo">
        <div className="relative h-[65.5%] overflow-hidden rounded-b-[9cqw]" style={isImage ? undefined : { background: animal.backdrop }}>
          {isImage && <Image src={animal.backdrop} alt="" fill sizes="24rem" loading={eager ? "eager" : "lazy"} className={`object-cover object-bottom ${id === "camel" ? "origin-bottom-right scale-125" : ""}`} />}
          <StatusBar />

          <div className="absolute inset-x-0 top-[17%] text-center">
            <p className={`${serif.className} text-[6.6cqw] leading-none`}>{Math.min(animal.goal, Math.round(score))} / {animal.goal} ml</p>
            <p className="mt-[1.6cqw] text-[4.1cqw] font-medium">{full ? "Goal met" : `${percent}% of your hydration goal`}</p>
          </div>

          <div className="absolute bottom-[7%] left-1/2 -translate-x-1/2" style={{ width: `${animal.size}%`, aspectRatio: animal.ratio, maxHeight: "64%" }}>
            <div className="absolute inset-0" style={id === "turtle" ? undefined : { background: "#38281ce0", mask, WebkitMask: mask }}>
              {id === "turtle" && <Image src={artwork} alt="" fill sizes="20rem" className="object-contain brightness-[.62] saturate-[.4]" />}
            </div>
            <div className="absolute inset-0" style={{ mask, WebkitMask: mask }}>
              {bands.map((band, i) => (
                <m.div
                  key={band.drink}
                  className="absolute inset-x-0"
                  style={{ background: drinks[band.drink].color, boxShadow: "inset 0 1px 0 rgb(0 0 0 / .14)" }}
                  initial={false}
                  animate={{ bottom: `${band.from * 100}%`, height: `${band.height * 100}%` }}
                  transition={reduceMotion ? { duration: 0 } : fillSpring}
                >
                  {i === bands.length - 1 && !full && (
                    <svg aria-hidden className="wave" viewBox="0 0 400 10" preserveAspectRatio="none">
                      <path fill={drinks[band.drink].color} d="M0 10V5q25-8 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V10Z" />
                    </svg>
                  )}
                </m.div>
              ))}
            </div>
          </div>

          {party > 0 && full && !reduceMotion && (
            <div key={party} aria-hidden className="confetti absolute inset-0">
              {Array.from({ length: 34 }, (_, i) => (
                <i key={i} style={{
                  left: `${(i * 37) % 100}%`, background: confettiColors[i % 5], animationDelay: `${(i % 9) * 45}ms`,
                  ["--dx" as string]: `${((i * 23) % 30) - 15}cqw`, ["--r" as string]: `${(i * 97) % 720}deg`,
                }} />
              ))}
            </div>
          )}
        </div>

        <fieldset className="mt-[4cqw] flex gap-[1.6cqw] overflow-x-auto px-[4.5cqw] py-[1cqw] [scrollbar-width:none]">
          <legend className="sr-only">Choose a drink</legend>
          {(Object.keys(drinks) as Drink[]).map((d) => (
            <label key={d} className="relative flex w-[19.4cqw] flex-none cursor-pointer flex-col items-center gap-[1.4cqw] rounded-[4cqw] px-[1cqw] pb-[2.4cqw] pt-[2cqw] has-checked:bg-[#cdeef4] has-checked:shadow-[inset_0_0_0_.5cqw_#1b6ca8] has-focus-visible:outline-3 has-focus-visible:outline-[#1b6ca8]">
              <input type="radio" name={group} value={d} checked={drink === d} onChange={() => setDrink(d)} className="absolute inset-0 cursor-pointer appearance-none opacity-0" />
              <Image src={`/hydrapet/demo/drink-${d}.webp`} alt="" width={90} height={90} className="h-[15cqw] w-[15cqw] object-contain" />
              <span className="whitespace-nowrap text-[3.9cqw] font-medium leading-none">{drinks[d].name}</span>
            </label>
          ))}
        </fieldset>

        <p className="mt-[2.6cqw] px-[5cqw] text-[4.1cqw] leading-snug text-[#505050]">
          {GLASS} ml of {drinks[drink].name.toLowerCase()} counts as <b className="text-[#2c2c2c]">{Math.round(GLASS * drinks[drink].weight)} ml</b> of water.
        </p>

        <div className="mt-auto flex gap-[2.5cqw] px-[4.5cqw] pb-[6.5cqw]">
          <button type="button" onClick={pour} disabled={full} className="h-[15cqw] flex-1 rounded-full bg-[#1b6ca8] text-[4.4cqw] font-semibold text-white transition-[scale,background-color] duration-300 active:scale-95 disabled:bg-[#0f7a3a]">
            {full ? `${animal.name} is happy` : `Add ${GLASS} ml ${drinks[drink].name}`}
          </button>
          <button type="button" aria-label="Empty and start again" onClick={() => { setLogs([]); setParty(0); }} className="grid h-[15cqw] w-[15cqw] flex-none place-items-center rounded-full text-[#1b6ca8] shadow-[inset_0_0_0_.5cqw_#1b6ca8] active:scale-95">
            <RotateCcw aria-hidden className="h-[5.6cqw] w-[5.6cqw]" />
          </button>
        </div>
        <p role="status" className="sr-only">{animal.name}, {percent} percent hydrated.</p>
      </div>
    </Phone3D>
  );
}
