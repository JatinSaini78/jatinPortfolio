"use client";

import { useSyncExternalStore } from "react";
import { animals } from "@/lib/hydration";
import { lastPour, onPour } from "@/lib/pour";

/** The page's last line remembers what the visitor did with its first one. */
export function CamelNote() {
  const pour = useSyncExternalStore(onPour, lastPour, () => null);
  const name = pour && animals[pour.animal].name.toLowerCase();
  return (
    <a href="#main" className="link tap inline-flex items-center">
      {!pour ? "The camel up top is still thirsty"
        : pour.full ? `You filled the ${name}. It says thanks`
        : `You gave the ${name} ${pour.ml.toLocaleString("en")} ml. It says thanks`}
    </a>
  );
}
