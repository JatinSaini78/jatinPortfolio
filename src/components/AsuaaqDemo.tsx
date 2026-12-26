"use client";

import { useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { Bell, Check, Clock, Heart, House, MapPin, NotebookText, Plus, Search, Star, UserRound } from "lucide-react";
import { cairo } from "@/lib/fonts";
import { Phone3D } from "./Phone3D";
import { StatusBar } from "./StatusBar";

/** Interface labels are the app's own strings in both languages. The listings are samples. */
const copy = {
  en: {
    pick: "English", dir: "ltr", search: "Search", tabs: ["All", "Latest", "Featured", "Price"], featured: "Featured", negotiable: "Negotiable",
    place: "Doha", ago: "6 hours ago", nav: ["Home", "My Ads", "Favourites", "My Account"],
    listings: [["Room for rent, 55 m²", "4,500 QAR"], ["Indoor plants", "180 QAR"], ["Vintage globe", "220 QAR"], ["Handmade rug", "350 QAR"]],
  },
  ar: {
    pick: "العربية", dir: "rtl", search: "ابحث هنا", tabs: ["الكل", "الأحدث", "مميز", "السعر"], featured: "مميز", negotiable: "قابل للتفاوض",
    place: "الدوحة", ago: "منذ 6 ساعات", nav: ["الصفحة الرئيسية", "اعلاناتي", "المفضلة", "حسابي"],
    listings: [["غرفة للإيجار، 55 م²", "4,500 ر.ق"], ["نباتات منزلية", "180 ر.ق"], ["كرة أرضية قديمة", "220 ر.ق"], ["سجادة يدوية", "350 ر.ق"]],
  },
} as const;
type Lang = keyof typeof copy;
/** The room, and three things in it. */
const photos = ["room", "plants", "globe", "rug"];
const navIcons = [House, NotebookText, Heart, UserRound];

/** Asuaaq's listing screen, rebuilt small: switch language and every part moves to its mirrored place. */
export function AsuaaqDemo() {
  const [lang, setLang] = useState<Lang>("en");
  const [dark, setDark] = useState(false);
  const [saved, setSaved] = useState<number[]>([1]);
  const reduceMotion = useReducedMotion();
  const t = copy[lang];
  const glide = { layout: "position" as const, transition: reduceMotion ? { duration: 0 } : ({ type: "spring", stiffness: 240, damping: 28 } as const) };
  const look = (dark
    ? { "--s": "#1f2224", "--t": "#ffffff", "--q": "#b9bfc2", "--c": "#34393c", "--r": "#ff8278", "--ok": "#7fd69c" }
    : { "--s": "#ffffff", "--t": "#1d1d1f", "--q": "#5f6468", "--c": "#f2f3f4", "--r": "#c4382e", "--ok": "#0f7a3a" }) as React.CSSProperties;
  const nav = (i: number) => {
    const Icon = navIcons[i];
    return (
      <m.span key={i} {...glide} className={`flex w-[21cqw] flex-col items-center gap-[1cqw] text-[2.7cqw] font-medium leading-tight ${i === 0 ? "text-(--r)" : "text-(--q)"}`}>
        <Icon aria-hidden className="h-[5.2cqw] w-[5.2cqw]" /><span className="whitespace-nowrap">{t.nav[i]}</span>
      </m.span>
    );
  };

  return (
    <div className="flex flex-col items-center gap-10">
      {/* The phone leans the way the language reads, so it mirrors along with the layout */}
      <Phone3D finish="silver" pose={{ y: lang === "ar" ? -0.4 : 0.4, x: 0.08, z: lang === "ar" ? 0.03 : -0.03 }} className="[--phone-w:min(19.5rem,74vw)]">
        <div dir={t.dir} lang={lang} role="group" aria-label="Asuaaq listing screen, a working sketch" style={look}
          className={`relative flex h-full flex-col bg-(--s) pt-[14.5cqw] text-(--t) transition-colors duration-500 ${lang === "ar" ? cairo.className : ""}`}>
          <StatusBar />
          <div className="flex items-center gap-[3cqw] px-[4cqw]">
            <m.span {...glide} className="flex h-[11cqw] flex-1 items-center gap-[2.5cqw] rounded-[2.6cqw] px-[3cqw] text-[4cqw] text-(--q) shadow-[inset_0_0_0_.3cqw_var(--c)]"><Search aria-hidden className="h-[5cqw] w-[5cqw] text-(--r)" />{t.search}</m.span>
            <m.span {...glide}><Bell aria-hidden className="h-[6cqw] w-[6cqw]" /></m.span>
          </div>
          <div className="mt-[2.5cqw] flex border-b border-(--c) text-[3.9cqw] font-medium">
            {t.tabs.map((tab, i) => (
              <m.span key={i} {...glide} className={`flex-1 pb-[2.4cqw] pt-[1.6cqw] text-center ${i === 0 ? "text-(--r) shadow-[inset_0_-.6cqw_0_var(--r)]" : "text-(--q)"}`}>{tab}</m.span>
            ))}
          </div>
          <ul className="min-h-0 flex-1 overflow-hidden px-[4cqw]">
            {t.listings.map(([title, price], i) => (
              <li key={i} className="flex gap-[3.4cqw] border-b border-(--c) py-[3.6cqw]">
                <m.span {...glide} className="relative block h-[34cqw] w-[34cqw] flex-none overflow-hidden rounded-[2.4cqw]">
                  <Image src={`/asuaaq/listing-${photos[i]}.webp`} alt="" fill sizes="9rem" className="object-cover" />
                  {i === 0 && <span className="absolute start-0 top-[2cqw] flex items-center gap-[1cqw] rounded-e-[1.4cqw] bg-[#8a5a00] px-[2cqw] py-[1.2cqw] text-[3cqw] font-semibold leading-none text-white"><Star aria-hidden className="h-[2.8cqw] w-[2.8cqw]" fill="currentColor" />{t.featured}</span>}
                </m.span>
                <span className="flex min-w-0 flex-1 flex-col items-start">
                  <span className="flex w-full items-start justify-between gap-[1cqw]">
                    <m.span key={lang} {...glide} className="text-[4.1cqw] font-medium leading-[1.35]">{title}</m.span>
                    <m.button {...glide} type="button" aria-pressed={saved.includes(i)} aria-label={`${t.nav[2]}: ${title}`} onClick={() => setSaved((all) => all.includes(i) ? all.filter((n) => n !== i) : [...all, i])}
                      className="-me-[2.5cqw] -mt-[2.5cqw] grid h-[11cqw] w-[11cqw] flex-none place-items-center text-(--r) active:scale-90">
                      <Heart aria-hidden className="h-[5cqw] w-[5cqw]" fill={saved.includes(i) ? "currentColor" : "none"} />
                    </m.button>
                  </span>
                  <m.b {...glide} className="text-[4.8cqw] font-semibold leading-[1.4]">{price}</m.b>
                  {i < 2 && <m.span {...glide} className="flex items-center gap-[1cqw] text-[3.4cqw] font-medium text-(--ok)"><Check aria-hidden strokeWidth={3} className="h-[3.4cqw] w-[3.4cqw]" />{t.negotiable}</m.span>}
                  <m.span {...glide} className="mt-auto flex flex-wrap gap-x-[2.6cqw] text-[3.3cqw] leading-normal text-(--q)">
                    <span className="flex items-center gap-[0.8cqw]"><MapPin aria-hidden className="h-[3.4cqw] w-[3.4cqw]" />{t.place}</span>
                    <span className="flex items-center gap-[0.8cqw]"><Clock aria-hidden className="h-[3.4cqw] w-[3.4cqw]" />{t.ago}</span>
                  </m.span>
                </span>
              </li>
            ))}
          </ul>
          <div aria-hidden className="relative flex items-start justify-between bg-(--s) px-[1cqw] pb-[7.5cqw] pt-[3cqw] shadow-[0_-.3cqw_0_var(--c)]">
            {nav(0)}{nav(1)}
            <span className="-mt-[5cqw] grid h-[13cqw] w-[13cqw] flex-none place-items-center rounded-full bg-[#c4382e] text-white"><Plus className="h-[6.5cqw] w-[6.5cqw]" /></span>
            {nav(2)}{nav(3)}
          </div>
        </div>
      </Phone3D>

      <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-4 font-semibold">
        <fieldset className="flex rounded-full bg-[#fbeeec] p-1">
          <legend className="sr-only">App language</legend>
          {(Object.keys(copy) as Lang[]).map((key) => (
            <label key={key} lang={key} className="relative flex min-h-12 cursor-pointer items-center rounded-full px-6 has-focus-visible:outline-3 has-focus-visible:outline-[#c4382e]">
              <input type="radio" name="app-language" value={key} checked={lang === key} onChange={() => setLang(key)} className="absolute inset-0 cursor-pointer appearance-none opacity-0" />
              {lang === key && <m.span layoutId="app-language" transition={glide.transition} className="absolute inset-0 rounded-full bg-[#c4382e]" />}
              <span className={`pointer-events-none relative transition-colors ${lang === key ? "text-white" : ""} ${key === "ar" ? cairo.className : ""}`}>{copy[key].pick}</span>
            </label>
          ))}
        </fieldset>
        <button type="button" role="switch" aria-checked={dark} onClick={() => setDark(!dark)} className="flex min-h-12 items-center gap-3 [--switch-on:#c4382e]">
          <span aria-hidden className="switch" />Dark mode
        </button>
      </div>
    </div>
  );
}
