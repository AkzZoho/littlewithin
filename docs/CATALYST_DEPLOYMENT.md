# Deploy LittleWithin to Catalyst Slate

Deployment requires explicit approval. The Slate preview uses Hosted Authentication and Data Store for optional account sync. No Catalyst Functions or API Gateway routes are required.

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
4. Deploy after approval. Open the assigned HTTPS origin and verify the dashboard, `/manifest.webmanifest`, `/sw.js`, and `/weeks/week-20-quarter.webp`. Inspect the browser developer tools for service worker activation and installability.
5. Keep `index.html` and `sw.js` revalidatable on each visit. Hashed files under `/assets/` and versioned model files can use longer cache lifetimes.

The application currently uses the root path and hash links. If future client-side paths are added, configure the host to serve `/index.html` for app navigations. Preserve genuine missing-file responses for JavaScript, CSS, the manifest, worker, and model files. Host the PWA at the root of the Slate origin because its manifest and worker use root scope. Consult the [Catalyst Slate documentation](https://docs.catalyst.zoho.com/en/slate/help/) for current console labels.

## Account sync on the Slate preview

Enable Embedded Authentication in Development. The app renders its own sign-in page and mounts Catalyst’s sign-in iframe with `css_url: /auth/signin.css`, so the form matches the LittleWithin theme. Every signed-out visitor sees that page; the app is not usable without an account on the preview. Public signup is enabled: the page’s Create account form registers App Users through the Web SDK, and Catalyst emails them a confirmation link. Admins can also add users under the App User role.

Create the `PregnancyPreferences` table with required VARCHAR columns `DateMethod` (8 characters) and `SourceDate` (10 characters), and the `PregnancyPlans` table with a required VARCHAR column `PlanKind` (20 characters) and a required TEXT column `PlanData` (10,000 characters). For each table, set both built-in roles to User scope. Give App User only Select, Insert, Update and Delete permissions, and leave the App Administrator role without table permissions. Apply the scopes before granting the permissions. Both tables exist in the Development environment; create them in Production before deploying there.

Check with two test accounts and fictional dates, including one created through Create account. Confirm a signed-out browser cannot read data. Sign in as the first user, save a date, and sign in again on a second browser to verify it loads. Sign in as the second user and confirm that only their own data is visible. Remove the first user's date and confirm a new session displays no saved date. Repeat for plans: tick a checklist item and fill in the birth plan as the first user, confirm they load on the second browser, and confirm the second user sees an empty plan. Confirm a signed-out visitor only sees the sign-in page, and that signing out returns to it.

## Optional Stratus asset storage

Use a dedicated bucket for public, licensed models if size or deployment limits warrant it. Serve versioned HTTPS URLs with `Content-Type: model/gltf-binary`. For a cross-origin bucket, allow `GET` and `HEAD` from the exact Slate origin in its CORS settings. Set a reasonable cache lifetime and test the response with the intended origin. Never put bucket credentials or signed access keys in the client bundle. Prefer same-origin delivery if offline caching is required. The current service worker caches same-origin model requests only.
