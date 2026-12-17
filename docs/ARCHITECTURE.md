# Architecture

LittleWithin is a static React and TypeScript PWA built by Vite and styled with Tailwind CSS and component styles. Guest browsing runs without a backend. On the Catalyst Slate preview, invited users can optionally sign in to Catalyst and sync their date. The homepage and its section links share one route.

- `src/App.tsx` coordinates onboarding, the week selector, and the dashboard. The selected week is independent of the estimated age once a user starts browsing.
- `src/lib/pregnancy.ts` uses calendar dates and assumes 280 days from LMP to EDD. `src/lib/preferences.ts` stores only the source date and method in IndexedDB. The estimate is recomputed when the app loads.
- `src/lib/catalystAuth.ts` uses the Slate preview’s hosted authentication. `src/lib/catalystPreferences.ts` accesses the `PregnancyPreferences` Data Store table, scoped to each App User. Signed-in saves send only the chosen date method and source date to Catalyst. The app can prefill a locally saved date at the user’s request. It never uploads it before the user saves.
- `src/data/weeks.ts` owns developmental copy, size references, and source metadata. The medical content policy describes clinical review requirements.
- `src/components/Viewer.tsx` maps an exact week to a model URL and owns viewer controls and fallbacks. `ModelScene.tsx` is lazy-loaded, loads GLB/glTF through Drei, and renders with React Three Fiber. The viewer can play the first authored animation clip. A future compatibility layer can coordinate transitions between models with matching skeletons or morph targets.
- `scripts/build-service-worker.mjs` builds a versioned shell cache from the production output. A controlled page uses the HTML matching its active worker, and the next worker activates through the standard browser update lifecycle. Model requests use a separate bounded cache. The service worker does not handle cross-origin requests or receive pregnancy preferences.

## Performance

The viewer limits drawing resolution to 1.8 DPR. It renders on demand when idle movement is disabled and uses a software-independent informational fallback when WebGL is unavailable. The JavaScript shell is precached, including the lazy viewer code. Model files are fetched individually and only same-origin GLBs of up to 12 MiB can enter the four-entry cache. Cache failures leave the online request usable.

## Validation

Vitest covers gestational arithmetic, content coverage, and the onboarding dialog. Playwright runs the production build for timeline keyboard navigation, IndexedDB persistence, WebGL rendering and camera input, service worker model caching, offline reload, and mobile layout without WebGL.
