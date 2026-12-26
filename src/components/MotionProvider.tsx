"use client";

import type { ReactNode } from "react";
import { LazyMotion } from "motion/react";

const loadFeatures = () => import("@/lib/motion-features").then((mod) => mod.default);

/** Pages render and work first; the animation engine arrives after. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <LazyMotion features={loadFeatures} strict>{children}</LazyMotion>;
}
