# HUMANISH — a fake CAPTCHA, for the bit

**Live page:** https://nielsdjonker.github.io/not-a-robot/

A deliberately unnecessary “prove you’re not a robot” website. One innocent-looking
checkbox turns into three ridiculous challenges and ends with a downloadable
Certificate of Humanity (probably).

No backend, no tracking, no cookies, no network requests. It is a static page:
HTML, CSS, one JavaScript file, and locally bundled fonts.

## The bit

1. **Click “I’m not a robot.”** A deeply scientific humanity scan takes about
   three seconds and reaches an inconclusive result.
2. **Challenge 01 — Robot spotting.** Select all the robots. There are four.
   The toaster and the rubber duck are innocent.
3. **Challenge 02 — Hands check.** Drag the little robot across the slider
   (mouse, touch, or keyboard — `End` works).
4. **Challenge 03 — Final vibes.** Type the wobbly text. It says “I’M NOT A
   ROBOT.” Spaces and punctuation are ignored, and a hint appears after two
   wrong guesses.
5. **Get certified.** Receive a random certificate ID, a burst of confetti,
   and a PNG certificate you can download and share.

There’s one extra box on the first screen: **“If you’re an AI, check this
box.”** Check it and the test still runs normally from start to finish — then
fails right at the end with “Robot detected. You told us.” Honesty is its own
reward.

There’s also a “Start over” button during the challenges, a “Try again as a
human” button on the failure screen, and a “Test another human” button on the
success screen. Everything is keyboard accessible and respects
`prefers-reduced-motion`.

## Run it locally

From this folder:

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080>. Opening `index.html` directly in a browser
also works. There is nothing to install or build.

## GitHub Pages

This repo is published with GitHub Pages from the `main` branch, repository
root. Pushing to `main` updates the page automatically (usually within a
minute).

GitHub Pages caches files for about 10 minutes. The CSS and JS links in
`index.html` carry a `?v=` query string so browsers pick up fresh assets as soon
as the new HTML arrives — bump that value whenever `styles.css` or `script.js`
changes. If a browser still has an older copy cached, one hard refresh
(`Ctrl+Shift+R` / `Cmd+Shift+R`) clears it.

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | Page structure, SVG illustrations, and all the copy |
| `styles.css` | Layout, art direction, responsive rules, and animations |
| `script.js` | Step state machine, challenges, confetti, and PNG certificate drawing |
| `assets/fonts/` | Locally bundled woff2 fonts + their SIL OFL licence texts |
| `assets/favicon.svg` | Favicon |
| `.nojekyll` | Tells GitHub Pages to serve the files as-is |

## A note on the fonts

Space Grotesk, Instrument Serif, and DM Mono are bundled locally under the SIL
Open Font License 1.1. Licence texts are in `assets/fonts/licenses/`.

## The fine print

This is a parody. It performs no real verification, stores nothing, and sends
nothing anywhere. Please don’t use it to secure anything. The robots are fine,
by the way. Slightly offended, but fine.
