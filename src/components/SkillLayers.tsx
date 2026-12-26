"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { expertise, projects } from "@/data/portfolio";
import { deepen } from "@/lib/depth";
import type { SkillStack } from "@/three/stack";

const cover = projects.linkle.screens.find((s) => s.id === "discover")!;

/** The skills as the layers of an iPhone. The one being read, or pointed at, lifts out of the stack. */
export function SkillLayers() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const stack = useRef<SkillStack>(null);
  const [active, setActive] = useState(0);
  const pointed = useRef(false);
  const reading = useRef(0);

  useEffect(() => deepen(canvas.current, (three) => {
    const { stage, leave } = three.join(canvas.current!, { distance: 2600, shadow: null });
    const slot = canvas.current!.parentElement!;
    let live: SkillStack | undefined;
    let gone = false;
    const show = (on: boolean) => { slot.toggleAttribute("data-solid", on); };
    const image = new Image();
    image.src = cover.src;
    image.decode().then(() => {
      if (gone) return;
      const picture = document.createElement("canvas");
      picture.width = 603;
      picture.height = 1311;
      picture.getContext("2d")!.drawImage(image, 0, 0, 603, 1311);
      stack.current = live = new three.SkillStack(stage, slot, three.texture(picture), expertise.length);
      live.choose(reading.current);
      stage.reveal([live.all], show);
    }, () => {});
    return () => { gone = true; stack.current = null; stage.forget(show); live?.leave(); leave(); };
  }), []);

  useEffect(() => { reading.current = active; stack.current?.choose(active); }, [active]);

  // While nobody points at a skill, the layer follows whichever one is being read.
  useEffect(() => {
    const rows = [...list.current!.children];
    const observer = new IntersectionObserver((entries) => {
      if (pointed.current) return;
      const here = entries.find((e) => e.isIntersecting);
      if (here) setActive(rows.indexOf(here.target));
    }, { rootMargin: "-56% 0px -43% 0px" });
    rows.forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mt-8 gap-x-16 lg:mt-14 lg:grid lg:grid-cols-[1.25fr_1fr] xl:gap-x-24">
      <div className="skill-stage lg:order-2"><div className="relative h-full"><canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" /></div></div>
      <ul ref={list} className="border-t border-white/20" onPointerLeave={() => { pointed.current = false; }}>
        {expertise.map((skill, i) => (
          <li key={skill.title} data-on={i === active || undefined}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") { pointed.current = true; setActive(i); } }} onFocus={() => setActive(i)}
            className="skill group relative border-b border-white/20 py-6 lg:py-7">
            <h3 className="font-medium text-brand-light lg:text-lg">{skill.title}</h3>
            <p className="mt-1 text-[clamp(1.3rem,1.8vw,1.7rem)] font-semibold leading-snug">{skill.tools}</p>
            {skill.href ? (
              <Link href={skill.href} className="mt-1.5 flex items-center gap-2 text-lg text-white/80 transition-colors after:absolute after:inset-0 group-hover:text-white">
                {skill.proof} <ArrowRight aria-hidden size={18} className="flex-none text-brand-light transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            ) : (
              <p className="mt-1.5 text-lg text-white/80">{skill.proof}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
