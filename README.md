# Anmol Raj — Portfolio

Astro static site, plain CSS design tokens, Motion for animation. No UI framework.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # type-check + static build into dist/
npm run preview   # serve the build
```

Deploy `dist/` to any static host (Vercel, Netlify, GitHub Pages, Cloudflare Pages).

## Where things live

| What | File |
| --- | --- |
| Profile, hero copy, contact, capabilities, About copy | `src/content/site.ts` |
| The three case studies (all text and image slots) | `src/content/projects.ts` |
| Colours, type scale, spacing, motion tokens | `src/styles/tokens.css` |
| Animations (hero intro, scroll story, reveals, reading progress) | `src/scripts/motion.ts` |
| Case-study template (one layout for all three) | `src/pages/work/[slug].astro` |
| Home scroll story ("tangled → structured") | `src/components/StoryStage.astro` |

## Motion

- The home page story pins on desktop: real project vocabulary starts scattered and settles into three ordered lists as you scroll, while three short chapters change on the left.
- Hero lines rise in on load, sections reveal once as they enter, case studies get a reading progress bar and an "On this page" index that follows your position, and the AI-ERP concept diagram draws step by step.
- With `prefers-reduced-motion` or without JavaScript, everything renders in its final state.

## Adding real details

1. **Email, LinkedIn, resume:** set `contact.email`, `contact.linkedin`, `contact.resume` in `src/content/site.ts`. Put the PDF in `public/` (e.g. `public/Anmol_Raj_Resume.pdf` → `resume: '/Anmol_Raj_Resume.pdf'`). Links switch on automatically; the placeholders disappear.
2. **Screenshots:** put approved, sanitized images in `public/work/<slug>/` and set `image: { src, alt, width, height }` on the matching solution area in `src/content/projects.ts`.
3. **Timelines:** replace `value: null` on the Timeline row of each project.
4. **Measured results:** add to `verifiedOutcomes` only with evidence.
5. **Domain:** set `site` in `astro.config.mjs` to enable canonical and absolute Open Graph URLs. Add `public/og.png` (1200×630) and pass `ogImage="/og.png"` in `BaseLayout`.

## Placeholders still showing

- `[ADD EMAIL]`, `[ADD LINKEDIN URL]`: footer and About
- `[ADD RESUME PDF]`: About › Resume (the nav "Resume" link points there until a PDF exists)
- `[Add confirmed timeline]`: every case study
- `[ADD VERIFIED OUTCOME]`: every case study
- `[ADD APPROVED PROJECT SCREENSHOT]`: one cover and five solution areas per case study (18 in total)
- Home project cards use typographic placeholders (real module/topic names) until screenshots exist

Use only sanitized or approved visuals. Never publish confidential Ramco Systems information.

## Screen recordings in case studies (option E)

Every visual slot in a case study can hold an animated recording of the interface instead of a still.
Export a sanitised MP4 (H.264, about 1600px wide, under ~4 MB, no sound) plus a poster frame, put them in
`public/work/<slug>/`, and add to that solution in `src/content/projects.ts`:

```ts
video: { mp4: '/work/rxd-design-system/compare.mp4', poster: '/work/rxd-design-system/compare.jpg',
         label: 'Comparing the current and AI-updated component', width: 1600, height: 1000 },
```

Recordings play muted and on loop only while on screen, have a Pause button, and never autoplay under reduced motion.
