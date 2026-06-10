# IQme — Matrix Reasoning (PWA)

An offline-first, mobile-first Progressive Web App that runs a short **visual matrix-reasoning**
task entirely in the browser. No backend, no accounts, no data leaves the device.

> **Honest framing:** this ships as a *brief, for-fun cognitive estimate* — **not** a validated or
> clinical IQ test. The bundled puzzles are original demo items with placeholder norms. See
> [Making it defensible](#making-it-defensible).

## Stack
- **[jsPsych 8](https://www.jspsych.org/)** — trial timing, response recording, progress bar.
- **Vite 6 + [vite-plugin-pwa](https://vite-pwa-org.netlify.app/)** — installable, offline service worker.
- **Inline SVG items** — puzzles are generated in JS, so the whole test caches with the JS bundle
  (no image files to preload or manage).

## Run it
```bash
npm install
npm run dev      # local dev server
npm run build    # production build -> dist/
npm run preview  # preview the production build (PWA active)
```
Install to a phone/desktop home screen from the browser's "Install app" prompt once served over HTTPS
(or localhost).

## How it's organised
The app is a small **multi-test platform**: a home screen lists available tests, and each test is a
self-contained module. `main.js` is just a router (home ↔ run test ↔ results).

| File | Responsibility |
|------|----------------|
| `src/main.js` | Router: shows the home screen, launches a test, renders its results |
| `src/home.js` | Home screen — catalogue of available tests |
| `src/tests/index.js` | **Test registry** — the array of available tests |
| `src/tests/matrix.js` | The Matrix Reasoning test (its jsPsych timeline + results call) |
| `src/tests/worldview.js` | The Worldview Compass test (30-item Likert scale, self-contained scoring + results) |
| `src/tests/bai.js` | The Bitcoin Alignment Index (54-item, 8-dimension Likert; weighted 0–100 score, archetype + report) |
| `src/items.js` | Procedural matrix item bank + distractor generation (deterministic) |
| `src/svg.js` | Renders cells / grids / options as inline SVG (incl. shapes & arrows) |
| `src/scoring.js` | Raw → z → IQ-style score, percentile, confidence band (**placeholder norms**) |
| `src/results.js` | Bell-curve canvas + score + disclaimer |
| `vite.config.js` | PWA manifest + offline caching |

## Adding another test (any topic — needn't be visual)
1. Create `src/tests/<your-test>.js` exporting a descriptor:
   ```js
   export const myTest = {
     id: 'memory',
     title: 'Memory Span',
     tagline: 'Recall sequences of increasing length.',
     badge: 'Memory',
     meta: '15 trials · ~6 min',
     build(jsPsych) { return [/* ...jsPsych timeline... */]; },
     renderResults(jsPsych, nav) { /* render into #app; nav = { onRetake, onHome } */ }
   };
   ```
2. Register it in `src/tests/index.js` (`import` + add to the `tests` array).

The home screen and router pick it up automatically — no engine changes. Each test can have its own
scoring/results; it doesn't have to use the matrix item bank.

## Making it defensible
The engine is real; the **content and norms are not**. To turn this into something you can stand behind:

1. **Swap in real items.** Replace `src/items.js` with the open-licensed **ICAR** matrix-reasoning
   items (https://icar-project.com, mirror on https://openpsychometrics.org). They're free to
   redistribute. The ICAR matrix set is small (~11–16 items) — enough for a *brief* estimate, not a
   full 30-minute test.
2. **Use published norms.** In `src/scoring.js`, replace `NORM.mean` / `NORM.sd` (and ideally use a
   raw-score → percentile lookup table) with ICAR's published online-sample statistics. Note these
   are self-selected online samples, *not* nationally representative — keep the disclaimer.
3. **Report a range, not a point.** The 68% confidence band is already shown; keep it.
4. **Keep the disclaimer prominent** (legal + ethical). It currently lives on the results screen and
   the intro.

## What's intentionally left out
- Demographic capture (age/sex) — needed only if you want age-normed percentiles.
- Analytics — none. Add nothing without a privacy notice.
- PNG icons — a single SVG icon is used. Generate 192/512 PNGs if you want maximum install-icon
  fidelity on older Android.
