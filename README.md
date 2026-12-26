# Jatin Saini, iOS Developer: portfolio

Next.js (App Router), TypeScript, Tailwind CSS, Motion and three.js. Every page is static.

```sh
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run typecheck
```

| Where | What |
| --- | --- |
| `src/data/portfolio.ts` | All content: profile, projects, experience, skills, games. Edit here first. |
| `src/lib/hydration.ts` | HydraPet's drink weights, goals and fill maths, ported from the Swift app. |
| `src/lib/pour.ts` | Tells the rest of the page what a visitor poured in a demo. |
| `src/app/globals.css` | Design tokens, the CSS iPhone, scroll and page transitions. The whole palette is at the top, and the 3D reads it too. |
| `src/three/` | The 3D: one renderer for the page (`engine.ts`), the iPhone, thick letters, month keys, the skills stack, the screen that comes apart. |
| `src/lib/depth.ts` | Loads the 3D after the page is ready. Without 3D, visitors keep the flat version. |
| `src/components/` | Interactive demos, case study proofs, desktop island and phone tab bar, phone frame, contact form. |
| `tools/resume.html` | Resume source. `npx -y -p playwright-core node tools/export-resume.js` writes the PDF. |
| `tools/export-og.js` | Link previews, photographed from the running site, and the touch icon. Run it after changing the look. |
| `tools/bake-studio.js` | Renders the studio that the 3D phones reflect to `src/three/studio.webp`. |
| `tools/export-letters.js` | Writes the headline font's outlines to `src/three/letters.json`. |

To change the palette, edit the colours in `globals.css`, then `themeColor` in `src/app/layout.tsx`, `src/app/icon.svg` and `tools/resume.html`, and run the two export tools.

**Hosting:** Netlify builds every push to `main` (`netlify.toml`) and fills in the site's address by itself.
Always update with `git push`: GitHub's web upload stops at 100 files, and the site then fails to build.
To show a GitHub link, set `github` in `src/data/portfolio.ts`.
