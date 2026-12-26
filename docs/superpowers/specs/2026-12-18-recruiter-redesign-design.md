# Recruiter-first redesign, realistic look (2026-12-18)

Approved in conversation, with the mockup at `.superpowers/mockups/realistic-v1.html`.

## Goal
A recruiter gets role, current employer, proof and contact in about 30 seconds. A hiring manager can open the
engineering detail with one click. The look stays the same: warm paper, Xcode blue, Instrument Serif + Manrope +
JetBrains Mono, the 3D character. On top of that it gets realistic materials and devices.

## Out of scope (the user decided)
- No Zapplogics client apps (1.0 or ZappFreelance), no app count, no release kit.
- No GitHub link, no location, no portfolio URL.
- Projects: Asuaaq, Linkle, HydraPet only, in that order.

## Site
- **Order:** Hero → 01 Work → 02 Experience → 03 Skills → 04 Contact. Nav: Work, Experience, Skills, plus Resume and Let's talk.
- **Hero:** keep the character and the `data-*` hooks hero.js uses. Add a current-employer chip (Zapplogics, since
  Sep 2025), a one-line pitch, and a proof row: 1+ years in iOS · 660+ unit tests written (465 Linkle + 199
  HydraPet) · Live on the App Store. Buttons: Resume, Email me. Add a floor shadow under the character.
- **Project cards:** meta line, name, one-line summary, facts row, 3 highlights with bold lead-ins, stack chips,
  then the link or an "Engineering notes" disclosure that holds the remaining detail. No fact appears twice.
  Asuaaq gets Apple's official App Store badge, linking to `https://apps.apple.com/app/asuaaq/id1539385826`.
  The 4.1★ is dropped: the US store shows 4.0, and ratings drift.
- **Phones:** a realistic iPhone (titanium band, black bezel, Dynamic Island, side buttons, glass glare) angled
  in 3D toward the copy, with a visible metal edge and a contact shadow. Each sits on a lit "studio" backdrop
  that keeps the per-project tint. The screen-switching and auto-scroll behaviour in main.js stays unchanged.
- **Experience:** open cards, no accordion, with logo tiles styled like app icons. Below them an education and
  certificate row (BCA, CCS University 2025 · Udemy iOS 16 & SwiftUI certificate 2025, linked to the PDF).
- **Skills:** same bento, with realistic card material. The AI tools move from the solid blue banner to a light,
  compact full-width strip.
- **Contact:** unchanged content. The window card gets more realistic depth.
- **Global:** very faint paper grain, layered realistic shadows, `prefers-reduced-motion` respected.
- **Meta:** refreshed description, JSON-LD, and an Open Graph and Twitter card image at `assets/og.png`
  (1200×630). Once the site has a domain, `og:image` needs an absolute URL.

## Resume (`tools/resume.html` → `assets/Jatin-Saini-iOS-Resume.pdf`)
- One page, one column, real text, Arial: stays ATS-safe. The accent matches the site's blue.
- A specific summary with no buzzwords. Zapplogics bullets keep the same facts with stronger verbs, plus
  collaboration and reusable components (the user's own earlier wording).
- Asuaaq store link. Linkle and HydraPet get their test counts and a "Tech:" line. Skills are grouped the way
  iOS job posts list them.

## Verification
Screenshots at 1440 and 390 widths. Hero frames still load, phone screens rotate and tall screens scroll, no
horizontal scroll on mobile, and the resume PDF stays on one page.
