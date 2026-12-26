"use client";

import { createContext, useContext, useEffect, useRef, type PointerEvent, type ReactNode, type RefObject } from "react";
import { deepen } from "@/lib/depth";
import type { StageOptions } from "@/three/engine";
import type { Finish, HeldPhone, Pose, Print } from "@/three/phone";
import { PhoneKeys } from "./Phone";

/** A larger canvas that several 3D things share. Without one, a phone brings its own. */
export interface SharedScene { canvas: RefObject<HTMLCanvasElement | null>; options: StageOptions }
export const SceneContext = createContext<SharedScene | null>(null);
const alone: StageOptions = { distance: 1600 };

const controls = "a, button, input, label, textarea, .scroller";

interface Props {
  children: ReactNode;
  className?: string;
  finish?: Finish;
  /** How the phone rests when nobody is touching it, in radians, and how far it stands off the page. */
  pose?: Partial<Pose>;
  print?: Omit<Print, "font" | "body">;
  /** Receives the live phone, to flip it or react to it. */
  held?: RefObject<HeldPhone | null>;
  /** Drinks poured on this phone’s screen splash. */
  splashes?: boolean;
}

/**
 * `Phone` with a real body: metal, glass, keys and cameras in WebGL, and the same working HTML on
 * its screen. Before the 3D arrives, and wherever it can't run, this is the flat CSS iPhone.
 */
export function Phone3D({ children, className = "", finish = "silver", pose, print, held, splashes }: Props) {
  const shared = useContext(SceneContext);
  const slot = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const phone = useRef<HeldPhone>(null);
  const grip = useRef<{ x: number; y: number; at: number; speed: number; moving: boolean } | null>(null);
  const { x = 0.06, y = -0.3, z = 0.02, lift = 40 } = pose ?? {};

  useEffect(() => deepen(slot.current, (three) => {
    // Held here, because React has already let go of the refs when the clean-up runs.
    const el = slot.current!;
    const face = screen.current!;
    const { stage, leave } = three.join((shared?.canvas ?? canvas).current!, shared?.options ?? alone);
    const root = getComputedStyle(document.documentElement);
    const live = new three.HeldPhone(stage, el, {
      finish, pose: { x, y, z, lift }, screen: face, splashes,
      print: print && { ...print, font: root.getPropertyValue("--font-expanded"), body: root.getPropertyValue("--font-gothic") },
    });
    const show = (on: boolean) => { el.toggleAttribute("data-solid", on); if (!on) face.style.transform = ""; };
    live.onTurned = (back) => el.toggleAttribute("data-back", back);
    stage.reveal([live.group], show);
    phone.current = live;
    if (held) held.current = live;
    return () => {
      stage.forget(show);
      el.removeAttribute("data-back");
      phone.current = null;
      if (held) held.current = null;
      live.leave();
      leave();
    };
    // Built once. A new pose is handed over below, without rebuilding the phone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []);

  useEffect(() => { phone.current?.settle({ x, y, z, lift }); }, [x, y, z, lift]);

  function press(e: PointerEvent<HTMLDivElement>) {
    if (!phone.current || !e.isPrimary) return;
    const box = e.currentTarget.getBoundingClientRect();
    phone.current.tap(((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1);
    if (!(e.target as Element).closest(controls)) grip.current = { x: e.clientX, y: e.clientY, at: e.timeStamp, speed: 0, moving: false };
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    const g = grip.current;
    if (!g || !phone.current) return;
    const dx = e.clientX - g.x;
    if (!g.moving) {
      if (Math.abs(dx) < 7) return;
      g.moving = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const turned = dx / (e.currentTarget.offsetWidth * 0.62);
    g.speed = g.speed * 0.6 + (turned / Math.max(0.008, (e.timeStamp - g.at) / 1000)) * 0.4;
    g.x = e.clientX;
    g.at = e.timeStamp;
    phone.current.drag(turned);
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    const g = grip.current;
    grip.current = null;
    if (g?.moving) phone.current?.drop(e.timeStamp - g.at > 90 ? 0 : g.speed);
  }

  return (
    <div
      ref={slot} className={`phone phone-3d ${className}`}
      onPointerDown={press} onPointerMove={drag} onPointerUp={release} onPointerCancel={release}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") phone.current?.reach(true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") phone.current?.reach(false); }}
      onFocus={(e) => { if (e.target.matches(":focus-visible")) phone.current?.reach(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) phone.current?.reach(false); }}
    >
      {!shared && <canvas ref={canvas} aria-hidden className="phone-canvas" />}
      <PhoneKeys />
      <div className="phone-body">
        <div ref={screen} className="phone-screen">
          {children}
          <span aria-hidden className="phone-island" />
          <span aria-hidden className="phone-glare" />
        </div>
      </div>
    </div>
  );
}
