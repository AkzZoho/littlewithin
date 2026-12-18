# LittleWithin

**A little life. A beautiful journey.**

LittleWithin is a free, private pregnancy companion for desktop, tablet, and mobile browsers. Explore all 40 gestational weeks with an interactive, illustrative 3D figure for weeks 3–40, and add an estimated due date or last menstrual period. On the Catalyst preview, visitors sign in or create a free account first, and can explicitly save a date to their account for use across devices. Local development runs without an account; append `?signin` to the dev URL to preview the sign-in layout.

## Develop locally

Prerequisites are Node.js 22.12 or later and npm.

```sh
npm ci
npm run dev
```

Vite prints the local development address. To try offline behavior, serve a production build on localhost or HTTPS.

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

For an existing compatible Chromium, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its path. Playwright starts the Vite preview server on port 4173. To run that server directly, use `npm run preview`.

## Use the viewer

Drag to rotate, scroll or pinch to zoom, and right-drag or two-finger drag to pan. With the canvas viewport focused, use the arrow keys to rotate, plus and minus to zoom, and 0 to reset. The on-screen controls offer zoom, reset, fullscreen, idle motion, and womb lighting.

Week 20 uses an original procedural GLB. Weeks 3–19 and 21–40 use stylized figures generated in the browser from per-week parameters: early cells, a curled embryo, then a fetus whose proportions change week by week. All are educational illustrations without clinical validation. Weeks 1 and 2 explain why there is nothing to show yet. A browser without WebGL can still use the timeline, dates, and educational content.

## Install and use offline

On a supported browser, choose **Install LittleWithin** or use the browser’s installation menu. On iOS or iPadOS, use Safari’s **Share → Add to Home Screen**. After an initial online visit, a production build caches its shell and recently loaded same-origin GLB files within a bounded cache. A model that has yet to be cached requires a connection.

## Project notes

- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Asset strategy](docs/ASSET_STRATEGY.md)
- [Catalyst Slate deployment](docs/CATALYST_DEPLOYMENT.md)
- [Medical content policy](docs/MEDICAL_CONTENT_POLICY.md)

LittleWithin is for education only. Pregnancy dates are estimates and the developmental summaries and figures are pending clinical review.
