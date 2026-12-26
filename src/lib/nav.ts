"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { projects, sections, type Slug } from "@/data/portfolio";

/** Sections that can be "here", including the one that has no link of its own. */
const places = [...sections, { id: "games", label: "Games" }];

/** Where the visitor is: the section on screen at home, or the app on a case study. */
export function usePlace() {
  const pathname = usePathname();
  const home = pathname === "/";
  const [section, setSection] = useState("");

  useEffect(() => {
    if (!home) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) setSection(e.target.id);
        else setSection((current) => (current === e.target.id ? "" : current));
      }),
      { rootMargin: "-45% 0px -54% 0px" },
    );
    places.forEach(({ id }) => { const el = document.getElementById(id); if (el) observer.observe(el); });
    return () => { observer.disconnect(); setSection(""); };
  }, [home]);

  const project = projects[pathname.split("/")[2] as Slug];
  return { section, label: project?.name ?? places.find((p) => p.id === section)?.label, inCaseStudy: Boolean(project) };
}

/** True while the visitor reads downward; false near the top or as soon as they scroll back up. */
export function useReadingDown() {
  const [down, setDown] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setDown(y > last && y > 160);
      last = y;
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return down;
}
