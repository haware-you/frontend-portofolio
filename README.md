# HAWAREE | UI Designer & Front-end Developer

Portfolio of **Abdullah Shidqi Hawari** (Hawaree): websites designed and built by hand.

## What's inside

- **Editorial type system:** Anton, Six Caps and Playfair Display on a vermilion / cream / ink palette
- **Preloader and intro:** counter, curtain reveal, character-by-character title animation
- **Smooth scrolling:** GSAP ScrollSmoother with parallax
- **Bahasa Indonesia first:** the Indonesian text is written in `index.html`, so it is what search engines index. An ID / EN switch in the rail swaps in the English from `i18n.js` (by `data-i18n` key) and remembers the choice; `?lang=en` in a link opens the English page.
- **Pinned horizontal "Works" section:** live sites (one client, three concepts, each labelled) in a browser frame. Hovering (or keyboard focus) pans a full-page screenshot from top to bottom; clicking opens the real site. On touch devices the preview plays when the panel reaches the middle of the screen.
- **WebGL image distortion:** Three.js shader with hover ripple, scroll-velocity bend and chromatic shift
- **Bedah proyek (breakdown):** one row per project with a down arrow; it opens a case study with persona, references and visual direction, how it was made, three specific problems with their fix (each next to a crop of the screenshot) and the launch. Content in both languages lives in `cases.js`. Each work panel links to its case, and `#case-<slug>` in a URL opens one directly.
- **Services as a process:** four steps (Talk, Design, Build, Launch), each with a short description
- **FAQ:** native `<details>` accordion, no extra JavaScript beyond a scroll refresh when an answer opens
- **WhatsApp CTA:** opens a chat pre-filled with a short question template (business name, type, what the site is for, logo and photos, deadline, budget)
- **Details:** custom cursor, film grain, chapter counter rail, full-screen menu
- **Responsive and accessible:** top-bar layout on mobile; keyboard focus scrolls the horizontal section to the focused project; respects `prefers-reduced-motion`; WebGL falls back to plain images

- **Price estimate (`brief/`):** a one-question-per-screen questionnaire in Bahasa Indonesia or English, with a progress bar, branching per business type, live ideas, and an estimate that is sent on WhatsApp. `brief/flow.html` maps the whole flow as a node canvas with a what-if simulator. Both read `brief/flow-data.js`; see DESIGN.md.

## Adding a project

1. Capture a full-page screenshot at 1440px wide and save it as `img/works/<name>-full.jpg` (aim for under ~300 KB).
2. Copy one of the live-site `<article class="panel">` blocks in `index.html`, then update the link, the title, the caption and the image path. Give new text a `data-i18n` key and add its English to `i18n.js`.
3. Add an entry to `cases.js` for its breakdown (same `slug` as the panel's `#case-<slug>` link). Mark it `kind: 'concept'` or `'client'` honestly; concept personas are shown as assumptions.

## Stack

Plain HTML, CSS and JavaScript, with no build step.

- [GSAP 3.13](https://gsap.com/) (ScrollTrigger, ScrollSmoother, SplitText)
- [Three.js r147](https://threejs.org/)

## Run locally

Any static server works:

```bash
npx serve .
```
