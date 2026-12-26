"use client";

import { useState, ViewTransition, type ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { ArrowRight, RotateCcw } from "lucide-react";
import { Phone3D } from "./Phone3D";
import { projects } from "@/data/portfolio";

type Box = [left: number, top: number, width: number, height: number];
interface Step { id: string; title: string; note: string; action: string; box: Box; right?: boolean }

/** The real path through the app. Boxes are percentages of the screenshot. */
const steps: Step[] = [
  { id: "discover", title: "Start with a plan", note: "What’s on near you this weekend. No profiles to swipe through first.", action: "Open this plan", box: [4.5, 50.5, 91, 36] },
  { id: "plan", title: "Everything you’d ask", note: "What, when, how far, and who’s going. The exact meeting point stays private until you join.", action: "Join the plan", box: [46, 88, 49.5, 7], right: true },
  { id: "joined", title: "You’re in", note: "The moment you join, the group chat opens. Add the plan to your calendar while you’re here.", action: "Open the group chat", box: [4.5, 69.5, 91, 6.6] },
  { id: "chat", title: "Say hi before Saturday", note: "Live messages and polls. If the signal drops, unsent messages wait and retry.", action: "Start again", box: [2, 6.5, 13, 7] },
];
const pose = { x: 0.1, y: 0.42, z: -0.03 };
const srcOf = (id: string) => projects.linkle.screens.find((s) => s.id === id)!;

/** The app's pitch on one side, the phone in the middle, and what just happened on the other. */
export function LinkleDemo({ children }: { children: ReactNode }) {
  const [[index, direction], setState] = useState<[number, number]>([0, 1]);
  const reduceMotion = useReducedMotion();
  const step = steps[index];
  const screen = srcOf(step.id);
  const last = index === steps.length - 1;
  const go = (next: number) => setState([(next + steps.length) % steps.length, next > index ? 1 : -1]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-12 gap-y-9 sm:max-lg:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:gap-x-20">
      <div className="sm:max-lg:col-span-2">{children}</div>

      <div className="flex justify-center max-lg:order-3">
        <ViewTransition name="phone-linkle" share="phone-morph" default="none">
          <div>
            <Phone3D finish="ink" pose={pose} className="[--phone-w:min(19.5rem,74vw)] lg:[--phone-w:min(20rem,calc((100svh-7.5rem)*0.474))]">
              <AnimatePresence initial={false} custom={direction}>
                <m.div
                  key={step.id} custom={direction} className="absolute inset-0 bg-black shadow-2xl"
                  variants={{
                    enter: (d: number) => ({ x: d > 0 ? "100%" : "-30%", zIndex: d > 0 ? 2 : 0 }),
                    center: { x: 0, zIndex: 1 },
                    exit: (d: number) => ({ x: d > 0 ? "-30%" : "100%", zIndex: d > 0 ? 0 : 2 }),
                  }}
                  initial="enter" animate="center" exit="exit"
                  transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 36 }}
                >
                  <Image src={screen.src} alt={screen.alt} width={screen.w} height={screen.h} sizes="24rem" className="shot" />
                  <button
                    type="button" aria-label={step.action} onClick={() => go(index + 1)}
                    className={`touch ${step.right ? "touch-right" : ""} focus-visible:outline-white`}
                    style={{ left: `${step.box[0]}%`, top: `${step.box[1]}%`, width: `${step.box[2]}%`, height: `${step.box[3]}%` }}
                  />
                </m.div>
              </AnimatePresence>
            </Phone3D>
          </div>
        </ViewTransition>
      </div>

      <div className="max-lg:order-2">
        <div className="flex max-w-sm gap-1" role="group" aria-label="Steps in the demo">
          {steps.map((s, i) => (
            <button key={s.id} type="button" onClick={() => go(i)} aria-label={`Step ${i + 1}: ${s.title}`} aria-current={i === index ? "step" : undefined}
              className="group grid h-11 flex-1 place-items-center">
              <span className={`h-1.5 w-full rounded-full transition-colors duration-300 ${i <= index ? "bg-[#ff7ac9]" : "bg-white/25 group-hover:bg-white/60"}`} />
            </button>
          ))}
        </div>
        <div aria-live="polite" className="mt-3 max-w-sm lg:min-h-40">
          <h4 className="text-[1.75rem] font-semibold leading-tight">{step.title}</h4>
          <p className="mt-3 text-lg text-white/80">{step.note}</p>
        </div>
        <button type="button" onClick={() => go(index + 1)} className="btn btn-line mt-6 max-lg:hidden hover:bg-white hover:text-ink">
          {step.action} {last ? <RotateCcw aria-hidden size={18} /> : <ArrowRight aria-hidden size={20} />}
        </button>
        <p className="mt-4 font-medium text-brand-light lg:hidden">Tap the dot to move through the app.</p>
      </div>
    </div>
  );
}
