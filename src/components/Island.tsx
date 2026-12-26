"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { ArrowDownToLine, Check } from "lucide-react";
import { profile, sections } from "@/data/portfolio";
import { onIslandMessage } from "@/lib/island";
import { usePlace, useReadingDown } from "@/lib/nav";

const spring = { type: "spring", stiffness: 420, damping: 36 } as const;

/**
 * Desktop navigation, shaped and sprung like the Dynamic Island. It shrinks to "you are here"
 * while someone reads down the page and opens on hover, focus, tap or scroll up. On phones only
 * its confirmations show; the tab bar does the navigating.
 */
export function Island() {
  const place = usePlace();
  const reading = useReadingDown();
  const reduceMotion = useReducedMotion();
  const [held, setHeld] = useState(false);
  const [message, setMessage] = useState("");
  const touched = useRef(false);

  useEffect(() => {
    let timer: number;
    const stop = onIslandMessage((text) => {
      setMessage(text);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setMessage(""), 2400);
    });
    return () => { stop(); window.clearTimeout(timer); };
  }, []);

  // A finger can't hover, so scrolling on closes what a tap opened.
  useEffect(() => { if (reading && touched.current) setHeld(false); }, [reading]);

  const small = reading && !held;
  const transition = reduceMotion ? { duration: 0 } : spring;
  const item = "relative flex h-11 items-center rounded-full px-4 text-white/80 transition-colors hover:text-white";

  return (
    <header className="no-print pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 md:top-4">
      <m.div
        layout transition={transition} style={{ borderRadius: 28 }}
        onPointerEnter={(e) => { touched.current = e.pointerType !== "mouse"; if (!touched.current) setHeld(true); }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") setHeld(false); }}
        onFocus={(e) => { if (e.target.matches(":focus-visible")) setHeld(true); }}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false); }}
        onClickCapture={(e) => { if (small && touched.current) { e.preventDefault(); e.stopPropagation(); setHeld(true); } }}
        className="pointer-events-auto relative hidden overflow-hidden bg-black text-white shadow-[0_0_0_1px_rgb(255_255_255/.14)] md:block"
      >
        <m.div layout="position" transition={transition} className="flex h-14 items-center gap-1 px-1.5">
          <Link href="/" className="flex h-11 items-center rounded-full px-4 font-semibold hover:text-brand-light">{profile.name}</Link>
          {small ? (
            place.label && <span className="flex h-11 items-center rounded-full bg-brand px-4 font-medium text-on-brand">{place.label}</span>
          ) : (
            <nav aria-label="Primary">
              <ul className="flex">
                {sections.map(({ id, label }) => (
                  <li key={id}>
                    <Link href={`/#${id}`} aria-current={place.section === id ? "true" : undefined} className={`${item} aria-[current]:text-on-brand aria-[current]:hover:text-on-brand`}>
                      {place.section === id && <m.span layoutId="island-active" transition={transition} className="absolute inset-0 rounded-full bg-brand" />}
                      <span className="relative">{label}</span>
                    </Link>
                  </li>
                ))}
                <li><a href={profile.resume} download className={`${item} ml-1 gap-2 bg-white/14 font-medium text-white hover:bg-white hover:text-ink`}>Resume <ArrowDownToLine aria-hidden size={17} /></a></li>
              </ul>
            </nav>
          )}
        </m.div>
        <Message text={message} transition={transition} className="absolute inset-0" />
      </m.div>

      <div className="relative h-13 w-64 overflow-hidden rounded-full md:hidden">
        <Message text={message} transition={transition} className="absolute inset-0 rounded-full" />
      </div>
      <p role="status" className="sr-only">{message}</p>
    </header>
  );
}

function Message({ text, transition, className }: { text: string; transition: object; className: string }) {
  return (
    <AnimatePresence>
      {text && (
        <m.p aria-hidden initial={{ y: "-110%" }} animate={{ y: 0 }} exit={{ y: "-110%" }} transition={transition}
          className={`${className} flex items-center justify-center gap-2 whitespace-nowrap bg-black px-4 font-semibold text-brand-light`}>
          <Check aria-hidden size={20} strokeWidth={3} />{text}
        </m.p>
      )}
    </AnimatePresence>
  );
}
