# Portfolio redesign: "Pro Cinematic" (2026-12-18)

Supersedes `2026-12-18-recruiter-redesign-design.md` (the light "recruiter-first, same look" version).
Chosen from the style board `.superpowers/mockups/styles-v1.html` (option 2), approved as described here.

## Goal

A dark, premium Apple "Pro launch page" portfolio that still answers a recruiter's questions in the first screen:
who (Jatin Saini), what (iOS Developer, SwiftUI + UIKit), where now (Zapplogics), how long (1.5 years),
proof (an app live on the App Store), and how to act (resume, email).

## Content rules (unchanged)

- Projects: Asuaaq, Linkle, HydraPet only. No other client apps, no app counts, no GitHub, no location, no release kit.
- 1.5 years of experience. No unit-test claims anywhere.
- Strictly factual status: Asuaaq live on the App Store; Linkle complete, not on the App Store; HydraPet in development.
- Say each fact once.

## Visual system

- Near-black page (#000 / #0b0b0d), one soft spotlight per section, off-white text (#f5f5f7), grey secondary (#a1a1a6).
- Silver gradient on display headings (solid fallback colour). Link blue #2997ff. Green live dot.
- Per-app glow tint: Asuaaq coral, Linkle violet, HydraPet aqua.
- One typeface: Inter Tight (400–700).
- Realistic titanium iPhones (reused component: band, bezel, island, glare, stacked edge layers).
- Motion: slow hero phone turn, scroll lift, fade-up reveals, fanned phones. All off under `prefers-reduced-motion`.

## Page

1. Nav: blurred glass bar; name; Work, Experience, Skills, Contact; Resume button.
2. Hero (100svh): eyebrow "iOS Developer · Open to roles", silver "Jatin Saini.", "Native iPhone apps in SwiftUI
   and UIKit. Built to ship.", Download resume + Email me; stats "1.5 yrs" (iOS Developer at Zapplogics) and
   "Live" (Asuaaq on the App Store); black titanium phone rising from a spotlight, turning slowly, straightening
   as the page scrolls.
3. Work intro, then one launch section per app: tinted eyebrow, huge silver name, one-line pitch, meta line;
   three fanned phones in the app's glow (front phone cycles all screens with pill tabs; existing `main.js`
   showcase logic); three feature columns; tech chips, App Store badge (Asuaaq), Engineering notes disclosure.
4. Experience: dark glass role cards (Zapplogics, Rudra), then education + certificate row.
5. Skills: Apple-style "Tech Specs" table (category left, items right).
6. Contact: silver "Hiring an iOS developer? Let's talk.", email / resume actions, email (copy), phone, LinkedIn;
   the Memoji character waving in a light video-call card (two frames alternate; laptop lid decal overlay).
7. Footer.

## Files

- `index.html`, `styles.css`, `main.js` rewritten. `hero.js` and the unused `frames/` are archived to
  `.superpowers/old-assets-2026-12-18/hero/`; the two wave frames move to `assets/character/`.
- `assets/og.jpg` re-rendered from `tools/brand-assets.html` in the new style.
- Resume PDF unchanged: plain, light and ATS-safe on purpose.
- Previous version backed up in `.superpowers/backup-2026-12-18-recruiter/`.

## Checks

Desktop 1440 and mobile 390: no horizontal scroll, no console errors, all images load, readable contrast,
keyboard focus visible, reduced motion respected.
