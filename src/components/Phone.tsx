import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import type { Screen } from "@/data/portfolio";

/** An iPhone drawn in CSS. Everything scales from its width, set with `--phone-w`. `Phone3D` gives it a body. */
export function Phone({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`phone ${className}`} style={style}>
      <PhoneKeys />
      <div className="phone-body">
        <div className="phone-screen">
          {children}
          <span aria-hidden className="phone-island" />
        </div>
      </div>
    </div>
  );
}

export function PhoneKeys() {
  return (
    <>
      <span aria-hidden className="phone-key" style={{ left: "-0.6cqw", top: "22%", height: "6.5%" }} />
      <span aria-hidden className="phone-key" style={{ left: "-0.6cqw", top: "30.5%", height: "6.5%" }} />
      <span aria-hidden className="phone-key" style={{ right: "-0.6cqw", top: "26%", height: "10%" }} />
    </>
  );
}

const sizes = "(max-width: 40rem) 80vw, 24rem";

/**
 * One app screenshot. Long ones scroll under fixed copies of their own status and tab bars;
 * `still` shows only the first screenful, for decoration that nobody should tab into.
 */
export function ScreenShot({ screen, eager = false, still = false }: { screen: Screen; eager?: boolean; still?: boolean }) {
  const loading = eager ? "eager" : "lazy";
  const bar = (src: string, side: string) =>
    <Image src={src} alt="" width={screen.w} height={60} sizes={sizes} loading={loading} className={`pointer-events-none absolute inset-x-0 h-auto w-full ${side}`} />;
  const shot = (className: string) =>
    <Image src={screen.src} alt={still ? "" : screen.alt} width={screen.w} height={screen.h} sizes={sizes} loading={loading} className={className} />;
  if (!screen.top) return shot("shot");
  return (
    <>
      {still ? shot("shot") : <div className="scroller" tabIndex={0} role="region" aria-label={`${screen.alt}. Scrollable.`}>{shot("h-auto w-full")}</div>}
      {bar(screen.top, "top-0")}
      {screen.tab && bar(screen.tab, "bottom-0")}
    </>
  );
}
