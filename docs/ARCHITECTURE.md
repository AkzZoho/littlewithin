# Architecture

LittleWithin is a static React and TypeScript PWA built by Vite and styled with Tailwind CSS and component styles. Local development runs without a backend or account. On the Catalyst Slate preview, every visitor signs in or creates an account first and can sync their date. The homepage and its section links share one route.

- `src/App.tsx` coordinates onboarding, the week selector, and the dashboard. The selected week is independent of the estimated age once a user starts browsing.
- `src/lib/pregnancy.ts` uses calendar dates and assumes 280 days from LMP to EDD. `src/lib/preferences.ts` stores only the source date and method in IndexedDB. The estimate is recomputed when the app loads.
- `src/lib/catalystAuth.ts` uses Catalyst embedded authentication on the Slate preview. `src/components/SignInPage.tsx` renders the themed sign-in screen and mounts Catalyst’s sign-in iframe, styled by `public/auth/signin.css` (Catalyst’s default stylesheet plus LittleWithin overrides; it is requested with a content hash because Slate caches static files for a year). Catalyst hides sign-up in that iframe, so the page has its own Create account form that calls the SDK’s `signUp`; Catalyst then emails a link to confirm the account and set a password. `App.tsx` shows that page until a session exists. `src/lib/catalystPreferences.ts` accesses the `PregnancyPreferences` Data Store table, scoped to each App User. Signed-in saves send only the chosen date method and source date to Catalyst. The app can prefill a locally saved date at the user’s request. It never uploads it before the user saves.
- `src/data/weeks.ts` owns developmental copy, size references, and source metadata. The medical content policy describes clinical review requirements.
- `src/components/Viewer.tsx` shows the selected week's illustration from four angles (front, three-quarter, side, back) mapped by `src/data/weekImages.ts`, and owns the angle, drag-to-turn, zoom, fullscreen, and motion controls and the fallback for weeks 1 and 2. The images sit on white paper; the viewer is light and `.viewer-figure` uses a CSS multiply blend so the paper disappears.
- `scripts/build-service-worker.mjs` builds a versioned shell cache from the production output. A controlled page uses the HTML matching its active worker, and the next worker activates through the standard browser update lifecycle. Week images use a separate bounded cache. The service worker does not handle cross-origin requests or receive pregnancy preferences.

## Performance

The JavaScript shell is precached. Week images (about 15 KB each, four per week) are fetched only for the week being viewed, and the 48 most recent enter the `littlewithin-weeks-v1` cache. Cache failures leave the online request usable.

## Validation

Vitest covers gestational arithmetic, content coverage, the onboarding dialog, and that every week has all four images. Playwright runs the production build for timeline keyboard navigation, IndexedDB persistence, the week illustration and its angle and keyboard controls, service worker image caching, offline reload, and mobile layout.
