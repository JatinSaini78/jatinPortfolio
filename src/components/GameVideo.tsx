"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Phone3D } from "./Phone3D";

/** Someone who asked for less motion, or less data, presses play themselves. */
const mayAutoplay = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

/** Real simulator footage. It downloads and plays only while it is on screen, and a pause sticks. */
export function GameVideo({ name, video, poster, lean }: { name: string; video: string; poster: string; lean: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const paused = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !mayAutoplay()) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) el.pause();
      else if (!paused.current) el.play().catch(() => {});
    }, { threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    paused.current = !el.paused;
    if (el.paused) el.play().catch(() => {}); else el.pause();
  };

  return (
    <Phone3D finish={lean < 0 ? "ink" : "silver"} pose={{ y: lean, x: 0.1, z: lean < 0 ? 0.05 : -0.05 }} className="[--phone-w:min(18rem,70vw)] lg:[--phone-w:min(17.5rem,22vw)]">
      <video ref={ref} src={video} poster={poster} muted loop playsInline preload="none" className="shot"
        aria-label={`${name} gameplay, recorded in the iOS simulator`} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" onClick={toggle} aria-label={`${playing ? "Pause" : "Play"} ${name} gameplay`} className="group absolute inset-0 z-20 focus-visible:outline-white focus-visible:-outline-offset-8">
        <span className={`absolute grid place-items-center rounded-full bg-black/75 text-white transition-[scale] duration-300 group-hover:scale-110 ${playing ? "bottom-[4%] right-[8%] h-11 w-11" : "left-1/2 top-1/2 h-16 w-16 -translate-1/2"}`}>
          {playing ? <Pause aria-hidden size={18} fill="currentColor" /> : <Play aria-hidden fill="currentColor" className="translate-x-0.5" />}
        </span>
      </button>
    </Phone3D>
  );
}
