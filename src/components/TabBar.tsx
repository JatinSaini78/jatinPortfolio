"use client";

import Link from "next/link";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { Briefcase, Layers, LayoutGrid, MessageCircle, UserRound } from "lucide-react";
import { sections } from "@/data/portfolio";
import { usePlace } from "@/lib/nav";

const icons = { work: LayoutGrid, about: UserRound, experience: Briefcase, expertise: Layers, contact: MessageCircle };

/** Phone navigation: an iOS tab bar, where a thumb already is. */
export function TabBar() {
  const place = usePlace();
  const reduceMotion = useReducedMotion();
  const active = place.inCaseStudy ? "work" : place.section;
  return (
    <nav aria-label="Primary" className="tab-bar no-print fixed inset-x-2.5 bottom-[max(0.625rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-md rounded-full bg-black p-1.5 text-white shadow-[0_0_0_1px_rgb(255_255_255/.14),0_12px_30px_-8px_rgb(0_0_0/.5)] md:hidden">
      <ul className="grid grid-cols-5">
        {sections.map(({ id, label }) => {
          const Icon = icons[id];
          return (
            <li key={id}>
              <Link href={`/#${id}`} aria-current={active === id ? "true" : undefined} className="relative flex h-13 flex-col items-center justify-center gap-1 rounded-full text-[0.6875rem] font-medium leading-none text-white/80 aria-[current]:text-on-brand">
                {active === id && <m.span layoutId="tab-active" transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-full bg-brand" />}
                <Icon aria-hidden size={20} strokeWidth={2.1} className="relative" />
                <span className="relative">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
