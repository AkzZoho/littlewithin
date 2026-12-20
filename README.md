# LittleWithin

**A little life. A beautiful journey.**

LittleWithin is a free, private pregnancy companion for desktop, tablet, and mobile browsers. Explore all 40 gestational weeks with an illustration of each week from 3 to 40, viewable from four angles, add an estimated due date or last menstrual period, and plan the pregnancy with a dated checklist, an appointment and scan timeline, a birth plan, a hospital-bag list, and short guides drawn from the NHS. On the Catalyst preview, visitors sign in or create a free account first, and can explicitly save a date to their account for use across devices. Their plans save to their account automatically. Local development runs without an account; append `?signin` to the dev URL to preview the sign-in layout.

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

Each week from 3 to 40 has an illustration from four angles: front, three-quarter, side, and back. Choose an angle at the top of the viewer, or drag sideways to turn the figure. Use the plus and minus buttons to zoom, reset to return to the three-quarter view, and fullscreen to enlarge the viewer. With the illustration focused, use the left and right arrow keys to turn, plus and minus to zoom, and 0 to reset. The Motion button pauses or plays a gentle floating motion, which is off when the device asks for reduced motion.

The illustrations come from licensed fetal development reference sheets (see [the asset strategy](docs/ASSET_STRATEGY.md)). They are educational illustrations without clinical validation. Weeks 1 and 2 explain why there is nothing to show yet.

## Plan your pregnancy

The **Plan** section has four tabs. The checklist and appointment timeline show the week each step usually falls and, once a date is set, the calendar dates. Tick items off, add your own tasks and appointments, and record the date, place and notes for each appointment. The birth plan and hospital bag can be printed. Plans save as you type: on this device, or to your account when signed in.

The **Guides** section suggests guides for the selected week, can be searched, and always shows the symptoms that need help straight away. Schedules and guidance follow NHS care in England; care elsewhere may differ.

## Install and use offline

On a supported browser, choose **Install LittleWithin** or use the browser’s installation menu. On iOS or iPadOS, use Safari’s **Share → Add to Home Screen**. After an initial online visit, a production build caches its shell and the most recently viewed week illustrations, up to about a dozen weeks. A week that has yet to be viewed requires a connection.

## Project notes

- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Asset strategy](docs/ASSET_STRATEGY.md)
- [Catalyst Slate deployment](docs/CATALYST_DEPLOYMENT.md)
- [Medical content policy](docs/MEDICAL_CONTENT_POLICY.md)

LittleWithin is for education only. Pregnancy dates are estimates and the developmental summaries and figures are pending clinical review.
