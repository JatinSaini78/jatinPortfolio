# Portfolio: "Made for thumbs" (2026-12-25)

Replaces the bold editorial site (git tag `portfolio-bold-editorial`). Next.js 16, TypeScript, Tailwind 4, Motion.

**Idea:** visitors use the apps instead of reading about them.
**Look:** cobalt `#2f55ff` with thick white letters, near-black blue ink, white (green until 26 December). Special Gothic Expanded One (display) and Special Gothic (text).
Thumb-reach arcs as the backdrop, a Dynamic Island as navigation. Each app section and case study takes its own app's colours.

## Demos
- Hero and HydraPet: recreation in React of the Swift rules (drink weights, goals, fill by area, spring 180/18.78).
- Linkle: five real screens linked the way the app links them.
- Asuaaq: drag between the light and dark versions of the home screen.
- TimberStack, PocketPutts: simulator recordings, labelled free-time games.

## Rules
- All content is in `src/data/portfolio.ts`. Claims were checked against project source; don't add numbers that weren't.
- Reveals are CSS scroll-driven, so content is visible without JavaScript. Reduced Motion turns animation off.
- `github` is null by choice. The certificate is not on the site (Jatin, Dec 25).
- The About photo is a cut-out of the October portrait (`portrait/source-color.png`, commit 63ea2e0).
- GSAP was left out: CSS and Motion cover everything here.

## Critical review, 25 December 2026
Rules that came out of reviewing the finished site as an outsider. Keep them when editing.
- Phones navigate from an iOS tab bar at the bottom, in thumb reach. The top of the screen is only for confirmations.
- The desktop island shrinks to "you are here" while someone reads down, and opens on hover, focus, tap or scroll up.
- Three heading sizes under the hero: an app's name (`text-title`), a section (`text-section`), a chapter (`text-heading`).
- Each app's demo, and what it's telling you, fits in one screen. A control never changes something off screen.
- Every case study has one thing to try: Linkle's outbox, Asuaaq's mirrored card, HydraPet's fill.
- Chapter headings say what the chapter found, not what kind of chapter it is.
- Claims about how Jatin works point at a place in one of the apps.

## Second critical review, 26 December 2026
- App screens are photographs of the running app, never design files. Linkle and HydraPet were captured at 3x in the
  iPhone 17 simulator at 9:41, from copies of the projects with sample data. Every figure on a screen must add up.
- Asuaaq's screens are the 2025 version, labelled as such. No placeholder text (“Lorem ipsum”) may be visible.
- Linkle's demo shows the plan before joining (area only, “Join plan”) and after. All its screens share one date.
- A gallery is a journey in order, and its captions are the steps. A case study opens on three different screens.
- Long screenshots contain their own status and tab bars. `ScreenShot` lays fixed copies over them and adds no spacing.
- Asuaaq's demo is about language, like the story beside it. Labels are the app's own strings; listings are samples.
- Set right-to-left details from `dir`, not Tailwind's `rtl:` variant: the build turns that into “any Arabic text”.
- Size goes in one sentence with large figures, not a row of statistics.
- Months run newest first, so each block sits over its own job.
- The page answers the visitor: a drink ripples through the thumb-reach arcs, and the footer remembers it.
- Each page sets `--page`, the colour Safari shows behind its bars. Plain sections set their own white.
- Every case study has its own share image in `public/og`.

## 3D and cobalt, 26 December 2026
Jatin asked for a 3D portfolio, then for a new palette. The flat green version is in `../jatin-portfolio-backup-2026-12-26`.
- 3D is something to hold, not decoration: phones turn over, letters press in, months are keys, the skills are an iPhone
  taken apart, and Linkle's Discover screen comes apart into its real components.
- The app on a 3D phone's screen is ordinary HTML moved by the phone's matrix, so demos, text and links keep working.
- One unit is one CSS pixel and z = 0 is the page. An object at rest lies exactly over the HTML it replaces.
- The page must work without 3D. It loads after the page is ready, and `html[data-flat]` hides what only makes sense in 3D.
- Nothing is drawn unless something moved. Positions are read once per frame, before any writing (`Stage.look`).
- Shaders are the slow part of a first visit. Shadows are projected outlines, reflections are baked, and materials are
  compiled in the background before their object appears. Adding shadow maps or a live environment brings the pause back.
- Safari doesn't cast 2D canvas shadows from off the canvas, and has no canvas blur filter. `smear` does the blur instead.
- Colours live in `@theme` in `globals.css`; 3D code asks for them with `tone("brand")`. Apps keep their own colours.
- Cobalt was chosen over lilac, daylight blue and yellow on the real page: the orange phone stands out most, and no app uses it.
