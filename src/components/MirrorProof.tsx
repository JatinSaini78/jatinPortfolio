"use client";

import { useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { ArrowRight, Check, Heart, MapPin, Star } from "lucide-react";
import { cairo } from "@/lib/fonts";

/** Badge, negotiable and button labels are the app's own strings, in both languages. */
const en = { featured: "Featured", title: "Room for rent, 55 m²", price: "4,500 QAR", negotiable: "Negotiable", place: "Doha, Qatar", ask: "Ask the seller" };
const ar: typeof en = { featured: "مميز", title: "غرفة للإيجار، 55 م²", price: "4,500 ر.ق", negotiable: "قابل للتفاوض", place: "الدوحة، قطر", ask: "اسأل البائع" };
/** Translating the words is the easy half. The middle step shows what it leaves broken. */
const steps = [
  { id: "en", pick: "English", dir: "ltr", lang: "en", t: en, note: "The eye starts at the photo on the left and ends at the arrow, which points onward." },
  { id: "words", pick: "Words only", dir: "ltr", lang: "ar", t: ar, note: "Arabic is read from the right, so now the photo comes last and the arrow points back the way you came." },
  { id: "mirrored", pick: "Mirrored", dir: "rtl", lang: "ar", t: ar, note: "Photo, badge, heart, tick and arrow all change sides. It reads from the photo to the arrow again." },
] as const;

/** One listing card in three steps. Every piece glides to its mirrored place. */
export function MirrorProof() {
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const { t, dir, lang, note } = steps[index];
  const glide = reduceMotion ? { duration: 0 } : ({ type: "spring", stiffness: 260, damping: 28 } as const);
  const move = { layout: "position" as const, transition: glide };

  return (
    <div className="mt-8 max-w-3xl rounded-3xl bg-(--panel) p-5 sm:p-8">
      <fieldset className="mx-auto flex w-fit max-w-full rounded-full bg-white p-1 shadow-[inset_0_0_0_1.5px_rgb(42_18_16/.15)]">
        <legend className="sr-only">Version of the card</legend>
        {steps.map((step, i) => (
          <label key={step.id} className="relative flex min-h-11 cursor-pointer items-center whitespace-nowrap rounded-full px-[clamp(0.35rem,5.5vw-0.75rem,1.5rem)] text-[clamp(0.85rem,4.4vw,1.0625rem)] font-semibold has-focus-visible:outline-3 has-focus-visible:outline-(--accent)">
            <input type="radio" name="card-version" value={step.id} checked={index === i} onChange={() => setIndex(i)} className="absolute inset-0 cursor-pointer appearance-none opacity-0" />
            {index === i && <m.span layoutId="card-version" transition={glide} className="absolute inset-0 rounded-full bg-(--accent)" />}
            <span className={`pointer-events-none relative transition-colors ${index === i ? "text-white" : ""}`}>{step.pick}</span>
          </label>
        ))}
      </fieldset>

      <div dir={dir} lang={lang} className={`mx-auto mt-6 flex max-w-xl flex-wrap gap-5 overflow-hidden rounded-2xl bg-white p-4 shadow-[0_16px_40px_-20px_rgb(42_18_16/.4)] sm:flex-nowrap ${lang === "ar" ? cairo.className : ""}`}>
        <m.div {...move} className="relative w-full flex-none sm:w-52">
          <Image src="/asuaaq/listing-room.webp" alt="" width={300} height={240} className="aspect-[5/3.4] w-full rounded-xl object-cover sm:aspect-square" />
          <m.span {...move} className="absolute start-0 top-3 flex items-center gap-1.5 rounded-e-lg bg-[#8a5a00] px-3 py-1.5 text-sm font-semibold leading-none text-white"><Star aria-hidden size={13} fill="currentColor" />{t.featured}</m.span>
        </m.div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-3">
            <m.p key={lang} {...move} className="text-xl font-semibold leading-snug">{t.title}</m.p>
            <m.span {...move} className="mt-1 flex-none text-(--accent)"><Heart aria-hidden size={22} /></m.span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
            <m.b {...move} className="text-2xl font-semibold">{t.price}</m.b>
            <m.span {...move} className="flex items-center gap-1.5"><Check aria-hidden size={17} className="text-brand-deep" />{t.negotiable}</m.span>
          </div>
          <m.p {...move} className="mt-2 flex items-center gap-1.5 self-start opacity-85"><MapPin aria-hidden size={17} />{t.place}</m.p>
          <m.p {...move} className="mt-5 flex items-center gap-2 self-start font-semibold text-(--accent) sm:mt-auto sm:pb-1">{t.ask}<ArrowRight aria-hidden size={18} className={dir === "rtl" ? "-scale-x-100" : ""} /></m.p>
        </div>
      </div>
      <p aria-live="polite" className="mx-auto mt-6 min-h-[4.5em] max-w-xl text-lg sm:min-h-[3em]">{note}</p>
      <p className="mx-auto mt-3 max-w-xl opacity-75">A sketch of a listing. The badge, tick and button labels are the app’s own Arabic.</p>
    </div>
  );
}
