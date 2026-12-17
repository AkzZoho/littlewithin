# Catalyst account sync

LittleWithin supports guest browsing and browser-local dates. Account sync can be enabled on a separate test deployment after the project is configured. A signed-in user explicitly saves a date to their account. Guest dates are never uploaded automatically.

## Catalyst development project

1. Enable Catalyst Hosted Authentication for project `187026000000014069`. Use `https://littlewithin-dmwrkovt.onslate.com` as the currently deployed Slate origin, or substitute the exact origin of a separate test deployment. Configure the allowed sign-in and sign-out return URL to be that origin's root. Create approved test users for the first rollout.
2. Create the `PregnancyPreferences` Data Store table. Create a mandatory, unique text column `ACCOUNT_ID` (up to 30 characters), a mandatory text column `DATE_METHOD` (at least 3 characters), and a mandatory text column `SOURCE_DATE` (10 characters). Keep this table inaccessible to direct end-user reads or writes. The function uses Catalyst's verified session user to select that user's account row.
3. Deploy the `pregnancy_sync` Advanced I/O function to Development with the Catalyst CLI or console. Set its server environment variable `LITTLEWITHIN_ORIGIN` to the exact Slate origin without a trailing slash.
4. Expose `/api/littlewithin/pregnancy` on that same Slate origin and map GET, PUT, and DELETE to the function through authenticated Catalyst routing. Require a Catalyst user session and preserve the Origin and `X-LittleWithin-Account` headers. Use the platform's auth routing for `/__catalyst/auth/login` and the SDK initialization endpoint. Verify both routes on the chosen Slate origin before enabling the feature. The frontend intentionally has no cross-origin fallback.
5. In a separate Slate test deployment, set `VITE_LITTLEWITHIN_SYNC=true` and build the account-sync branch. Leave this variable unset on the current deployment until the authenticated flow is verified. This flag is public build configuration. The frontend requires no secrets.

## Smoke test with two test accounts

- Open the site signed out and confirm the timeline and local dates work. Confirm the account endpoint rejects unauthenticated requests.
- Sign in as test account A and save a made-up date. Confirm it appears in a separate browser signed in as A.
- Sign in as B in a separate browser and confirm A's date is absent. Send a write with a stale account identifier and confirm it is rejected. Verify browser requests cannot read the Data Store table directly.
- Remove A's saved date and verify it is removed when another browser signed in as A reloads. Use separate browser profiles for these tests.
- Confirm the sign-out flow returns to the guest experience. Guests can still use the offline app shell. Synced dates stay in the account and are not written to the browser's guest store.

Relevant platform examples: [Slate Hosted Authentication](https://github.com/catalystbyzoho/tutorial-slate-hosted-authentication) and [Catalyst authentication documentation](https://docs.catalyst.zoho.com/en/cloud-scale/help/authentication/introduction/).
