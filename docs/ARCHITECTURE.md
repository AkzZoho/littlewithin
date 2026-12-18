# Architecture

LittleWithin is a static React and TypeScript PWA built by Vite and styled with Tailwind CSS and component styles. Local development runs without a backend or account. On the Catalyst Slate preview, every visitor signs in or creates an account first and can sync their date. The homepage and its section links share one route.

- `src/App.tsx` coordinates onboarding, the week selector, and the dashboard. The selected week is independent of the estimated age once a user starts browsing.
- `src/lib/pregnancy.ts` uses calendar dates and assumes 280 days from LMP to EDD. `src/lib/preferences.ts` stores only the source date and method in IndexedDB. The estimate is recomputed when the app loads.
- `src/lib/catalystAuth.ts` uses Catalyst embedded authentication on the Slate preview. `src/components/SignInPage.tsx` renders the themed sign-in screen and mounts Catalyst’s sign-in iframe, styled by `public/auth/signin.css` (Catalyst’s default stylesheet plus LittleWithin overrides; it is requested with a content hash because Slate caches static files for a year). Catalyst hides sign-up in that iframe, so the page has its own Create account form that calls the SDK’s `signUp`; Catalyst then emails a link to confirm the account and set a password. `App.tsx` shows that page until a session exists. `src/lib/catalystPreferences.ts` accesses the `PregnancyPreferences` Data Store table, scoped to each App User. Signed-in saves send only the chosen date method and source date to Catalyst. The app can prefill a locally saved date at the user’s request. It never uploads it before the user saves.
- `src/data/weeks.ts` owns developmental copy, size references, and source metadata. The medical content policy describes clinical review requirements.
- `src/components/Viewer.tsx` maps an exact week to a model URL, or else to a procedural stage from `src/data/stages.ts`, and owns viewer controls and fallbacks. `ProceduralFigure.tsx` builds that stage from primitive shapes and scales it to fill the viewer. `ModelScene.tsx` is lazy-loaded, loads GLB/glTF through Drei, and renders with React Three Fiber. The viewer can play the first authored animation clip. A future compatibility layer can coordinate transitions between models with matching skeletons or morph targets.
- `scripts/build-service-worker.mjs` builds a versioned shell cache from the production output. A controlled page uses the HTML matching its active worker, and the next worker activates through the standard browser update lifecycle. Model requests use a separate bounded cache. The service worker does not handle cross-origin requests or receive pregnancy preferences.

## Performance

The viewer limits drawing resolution to 1.8 DPR. It renders on demand when idle movement is disabled and uses a software-independent informational fallback when WebGL is unavailable. The JavaScript shell is precached, including the lazy viewer code. Model files are fetched individually and only same-origin GLBs of up to 12 MiB can enter the four-entry cache. Cache failures leave the online request usable.

## Validation

Vitest covers gestational arithmetic, content coverage, and the onboarding dialog. Playwright runs the production build for timeline keyboard navigation, IndexedDB persistence, WebGL rendering and camera input, service worker model caching, offline reload, and mobile layout without WebGL.
