# LittleWithin

**A little life. A beautiful journey.**

LittleWithin is a free, private pregnancy companion for desktop, tablet, and mobile browsers. Explore all 40 gestational weeks, experience the original interactive week 20 illustration, or add an estimated due date or last menstrual period. Guest pregnancy dates stay in the current browser. Deployments configured for account sync let a signed-in user explicitly save a date to their Catalyst account.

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

The proof of concept has one original procedural GLB. It is an educational illustration and has no clinical validation. Every week has developmental reading, and weeks without a model say so. A browser without WebGL can still use the timeline, dates, and educational content.

## Install and use offline

On a supported browser, choose **Install LittleWithin** or use the browser’s installation menu. On iOS or iPadOS, use Safari’s **Share → Add to Home Screen**. After an initial online visit, a production build caches its shell and recently loaded same-origin GLB files within a bounded cache. A model that has yet to be cached requires a connection.

## Project notes

- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Asset strategy](docs/ASSET_STRATEGY.md)
- [Catalyst Slate deployment](docs/CATALYST_DEPLOYMENT.md)
- [Catalyst account sync](docs/CATALYST_ACCOUNT_SYNC.md)
- [Medical content policy](docs/MEDICAL_CONTENT_POLICY.md)

LittleWithin is for education only. Pregnancy dates are estimates and the developmental summaries and figures are pending clinical review.
