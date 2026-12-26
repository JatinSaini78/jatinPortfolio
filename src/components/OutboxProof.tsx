"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

type State = "sending" | "failed" | "sent";
interface Bubble { text: string; state: State }

/** The app's own suggested openers. */
const openers = ["Hi everyone!", "First time here", "Anyone going solo?"];

/** Linkle's offline outbox, small enough to try: same states and wording as GroupChatViewModel. */
export function OutboxProof() {
  const [online, setOnline] = useState(false);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const signal = useRef(online);
  const timers = useRef<number[]>([]);
  useEffect(() => { const all = timers.current; return () => all.forEach((t) => window.clearTimeout(t)); }, []);

  const mark = (text: string, state: State) => setBubbles((all) => all.map((b) => (b.text === text ? { ...b, state } : b)));
  function deliver(text: string, wait = 0) {
    mark(text, "sending");
    timers.current.push(window.setTimeout(() => mark(text, signal.current ? "sent" : "failed"), 800 + wait));
  }
  function send(text: string) {
    setBubbles((all) => [...all, { text, state: "sending" }]);
    deliver(text);
  }
  function flip() {
    signal.current = !online;
    setOnline(!online);
    // The connection is back: everything waiting goes out by itself, oldest first.
    if (!online) bubbles.filter((b) => b.state === "failed").forEach((b, i) => deliver(b.text, i * 350));
  }

  const waiting = bubbles.filter((b) => b.state === "failed").length;
  const left = openers.filter((o) => !bubbles.some((b) => b.text === o));

  return (
    <div className="mt-8 grid max-w-3xl gap-x-8 gap-y-6 rounded-3xl bg-(--panel) p-5 sm:grid-cols-[1fr_1.15fr] sm:p-7">
      <div className="flex flex-col">
        <p className="text-xl font-semibold">Try it with no signal</p>
        <p className="mt-2 text-lg opacity-85" role="status">
          {bubbles.length === 0 ? "Send a message, then bring the signal back."
            : waiting && !online ? `${waiting === 1 ? "One message is" : `${waiting} messages are`} waiting. Turn the signal on.`
            : bubbles.every((b) => b.state === "sent") ? "Delivered, each one once."
            : "Sending."}
        </p>
        <button type="button" role="switch" aria-checked={online} onClick={flip} className="mt-6 flex min-h-12 items-center gap-4 self-start font-semibold [--switch-on:#34c759]">
          <span aria-hidden className="switch" />Signal
        </button>
      </div>

      <div className="flex min-h-88 flex-col rounded-2xl bg-black p-4">
        <p className="text-sm text-white/70">Priya</p>
        <p className="mt-1 max-w-[85%] self-start rounded-2xl rounded-bl-md bg-[#1f1f22] px-4 py-2.5">Anyone going solo? Happy to meet at the gate.</p>
        <ul className="mt-3 grid justify-items-end gap-2.5">
          {bubbles.map((b) => (
            <li key={b.text} className="grid justify-items-end">
              <span className={`rounded-2xl rounded-br-md bg-white px-4 py-2.5 text-black transition-opacity duration-300 ${b.state === "sent" ? "" : "opacity-60"}`}>{b.text}</span>
              {b.state === "failed" && <button type="button" onClick={() => deliver(b.text)} className="min-h-7 text-sm font-medium text-(--accent)">Not sent. Tap to retry.</button>}
              {b.state === "sending" && <span className="flex min-h-7 items-center text-sm text-white/70">Sending…</span>}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          {left.map((o) => <button key={o} type="button" onClick={() => send(o)} className="min-h-11 rounded-full px-4 text-white shadow-[inset_0_0_0_1.5px_rgb(255_255_255/.35)] transition-[background-color,scale] hover:bg-white/14 active:scale-95">{o}</button>)}
          {left.length === 0 && <button type="button" onClick={() => setBubbles([])} className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-white shadow-[inset_0_0_0_1.5px_rgb(255_255_255/.35)] hover:bg-white/14"><RotateCcw aria-hidden size={16} /> Start again</button>}
        </div>
      </div>
    </div>
  );
}
