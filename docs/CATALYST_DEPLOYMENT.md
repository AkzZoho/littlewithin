# Deploy LittleWithin to Catalyst Slate

Deployment requires explicit approval. The app is a static site and does not require Catalyst Functions, Data Store, or an API gateway.

| Slate setting | Value |
| --- | --- |
| Repository | `AkzZoho/littlewithin` |
| Project directory | Repository root |
| Node version | 22.12 or later |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Publish directory | `dist` |

## Connect the GitHub repository

1. In the target Zoho Catalyst project, open Slate and create a static site from a Git repository.
2. Connect GitHub and grant repository access. Select `AkzZoho/littlewithin` and choose an approved branch. Use `main` for production after changes are reviewed.
3. Configure the install and build commands and the output directory above in the project settings. Select a compatible Node runtime if the console offers a version selector.
4. Deploy after approval. Open the assigned HTTPS origin and verify the dashboard, `/manifest.webmanifest`, `/sw.js`, and `/models/week-20.glb`. Inspect the browser developer tools for service worker activation and installability.
5. Keep `index.html` and `sw.js` revalidatable on each visit. Hashed files under `/assets/` and versioned model files can use longer cache lifetimes.

The application currently uses the root path and hash links. If future client-side paths are added, configure the host to serve `/index.html` for app navigations. Preserve genuine missing-file responses for JavaScript, CSS, the manifest, worker, and model files. Host the PWA at the root of the Slate origin because its manifest and worker use root scope. Consult the [Catalyst Slate documentation](https://docs.catalyst.zoho.com/en/slate/help/) for current console labels.

## Optional Stratus asset storage

Use a dedicated bucket for public, licensed models if size or deployment limits warrant it. Serve versioned HTTPS URLs with `Content-Type: model/gltf-binary`. For a cross-origin bucket, allow `GET` and `HEAD` from the exact Slate origin in its CORS settings. Set a reasonable cache lifetime and test the response with the intended origin. Never put bucket credentials or signed access keys in the client bundle. Prefer same-origin delivery if offline caching is required. The current service worker caches same-origin model requests only.
