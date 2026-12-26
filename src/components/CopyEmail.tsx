"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { profile } from "@/data/portfolio";
import { sayInIsland } from "@/lib/island";

export function CopyEmail({ className = "" }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      sayInIsland("Email copied");
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  }
  return (
    <button type="button" onClick={copy} className={`btn btn-line ${className}`}>
      {copied ? <Check aria-hidden size={19} strokeWidth={2.5} /> : <Copy aria-hidden size={19} />}
      {copied ? "Copied" : "Copy email"}
    </button>
  );
}
