"use client";

import { useState, type FormEvent } from "react";
import { profile } from "@/data/portfolio";

const topics = {
  interview: { label: "An interview", subject: "Interview invitation: iOS Developer", text: "We’d like to invite you to an interview for an iOS Developer role. Which times suit you this week?" },
  role: { label: "A role", subject: "iOS Developer role", text: "We’re hiring an iOS Developer and I think you could be a good fit. Are you open to a short call this week?" },
  question: { label: "A question", subject: "A question about your work", text: "I’ve been looking through your portfolio and have a question:" },
} as const;
type Topic = keyof typeof topics;

/** Writes the first message for the visitor, then hands it to their own email or WhatsApp. */
export function MessageForm() {
  const [topic, setTopic] = useState<Topic>("interview");
  const [text, setText] = useState<string>(topics.interview.text);
  const [name, setName] = useState("");

  function pick(next: Topic) {
    // Keep anything the visitor typed themselves.
    if (text.trim() === "" || text === topics[topic].text) setText(topics[next].text);
    setTopic(next);
  }

  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const via = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value;
    const body = `Hi Jatin,\n\n${text.trim()}\n\n${name.trim()}`.trim();
    if (via === "whatsapp") {
      window.open(`https://wa.me/${profile.phoneDigits}?text=${encodeURIComponent(body)}`, "_blank", "noopener");
    } else {
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(topics[topic].subject)}&body=${encodeURIComponent(body)}`;
    }
  }

  const field = "mt-2 w-full rounded-2xl font-normal border-2 border-ink/25 bg-white px-4 py-3 text-ink placeholder:text-ink-soft focus:border-ink focus:outline-none";
  return (
    <form onSubmit={send} className="rounded-[2.25rem] bg-white p-5 text-ink sm:p-9">
      <fieldset>
        <legend className="text-2xl font-semibold">What’s it about?</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {(Object.keys(topics) as Topic[]).map((key) => (
            <label key={key} className="relative flex min-h-12 cursor-pointer items-center rounded-full bg-mist px-[clamp(0.7rem,2.9vw,1.25rem)] font-medium transition-colors hover:bg-rule has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
              <input type="radio" name="topic" value={key} checked={topic === key} onChange={() => pick(key)} className="absolute inset-0 cursor-pointer appearance-none opacity-0" />
              {topics[key].label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-6 block font-medium">Message
        <textarea rows={4} required value={text} onChange={(e) => setText(e.target.value)} className={`${field} resize-y`} />
      </label>
      <label className="mt-4 block font-medium">Your name and company
        <input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
      </label>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" value="email" className="btn btn-ink">Write email</button>
        <button type="submit" value="whatsapp" className="btn btn-line">Open WhatsApp</button>
      </div>
      <p className="mt-4 text-ink-soft">Opens your own app with this message filled in. You press send.</p>
    </form>
  );
}
