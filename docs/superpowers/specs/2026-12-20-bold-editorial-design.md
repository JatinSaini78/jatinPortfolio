# Portfolio: bold editorial redesign (2026-12-20)

Replaces the "Pro Cinematic" version (copy in `.superpowers/backup-2026-12-20-cinematic/`).
Reference picked by Jatin: dribbble.com/shots/27523895 (Personal Portfolio, Framer). Approved from
`.superpowers/mockups/bold-v1.html`.

## Look
- Charcoal `#1d1d1d` and white sections, warm off-white `#f6f4f1` for contact.
- Swift orange `#f05138` for fills and large text; `#d4402a` behind small white text (4.6:1);
  `#c73c25` for small orange text on white (5:1).
- Archivo variable font. Headings: width 68%, weight 800, uppercase. Keep "iOS" / "iPHONE" casing with
  `<span class="keep">i</span>`.

## Page (index.html)
1. Fixed nav: logo, Work / Process / Experience / Skills / Contact, "Let's talk" (opens Say hi).
   Turns solid after 40px, hides while scrolling down.
2. Hero: label, headline "iPhone apps that ship to the App Store", 1.5 yrs + Asuaaq proof lines,
   Resume + See my work, orange circle with the hero figure, giant "JATIN SAINI", rotating Say hi badge.
3. Selected work: Asuaaq, Linkle, HydraPet cards + "Your app could be next" tile. Cards open
   full-screen case-study dialogs (`#case-<id>`, deep-linkable) with meta, a sideways screen gallery
   (long screens scroll inside the phone, status/tab bars stay put), highlights, stack, notes, next project.
4. How I work (dark): four steps = the Zapplogics day-to-day work.
5. Experience table: Zapplogics (Sep 2025 – now), Rudra IT Network internship (Jul – Aug 2025).
6. Toolkit: two marquee rows + four detail columns (data, Apple frameworks, workflow, AI tools).
7. Let's talk now + email (copy) / phone / LinkedIn / resume. Footer.
8. Say hi sheet: WhatsApp or email recruiter templates (unchanged logic, restyled).

## Swapping in the real photo
1. `swift tools/cutout-photo.swift ~/path/photo.jpg /tmp/jatin-cut.png` (Vision subject lift, macOS 14+).
2. `cwebp -q 88 -alpha_q 100 /tmp/jatin-cut.png -o assets/photo/jatin.webp`
3. In `index.html` `.hero__fig`, replace the two Memoji images with one
   `<img class="hero__img is-on" src="assets/photo/jatin.webp" alt="Jatin Saini" width=… height=…>`.
   The wave animation only runs when there are two frames.
4. Re-render the link preview: point `tools/brand-assets.html` at the photo, then
   `node tools/export-assets.js`.

## Content rules
Only Asuaaq, Linkle, HydraPet. 1.5 years of experience. No unit tests, GitHub link, location, app count,
release kit or site URL. Linkle and HydraPet read as finished apps: no status, progress, "mocked" or "next" wording (Dec 20),
but never claim features they lack or an App Store release.
No education/certificates on the site (they stay in the resume).

## Case studies (Linkle, HydraPet)
Five numbered sections under the gallery: the brief (with a 4-number stats strip), how it's built,
hard problems, when the specs disagreed (a Figma / PRD / Built table), and "The details" (three feature columns).
Asuaaq keeps the short "What I did" + stack layout, which fits an internship role.

Every claim was checked against the code in `~/Desktop/Practice/Personal/{Linkle,HydraPet}` (Dec 20).
- Linkle: `docs/Portfolio-Brief.md`, `docs/Firebase.md` and `docs/Figma-PRD-Mismatches.md` are the sources.
  The Figma file and PRD came from a designer and a PM; Jatin was the only iOS developer. Plans and
  profiles are mocked; sign-in, chat and StoreKit 2 (local config) are real. The pinned note does NOT
  update live, and there are no push notifications.
- HydraPet: the spec docs target Flutter; the app is native SwiftUI + SwiftData (iOS 18.6).
  There is no companion unlock system yet: all 6 animals and 9 themes are free, and monetisation was
  left out on purpose. Numbers: 13 drinks, 6 companions, 19 challenges, 8 languages;
  design-drift audit = 10 screens, 21 deviations (tab icon and home artwork fixed).
