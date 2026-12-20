# LittleWithin project instructions

- Use React, TypeScript, Vite, and Tailwind CSS. Keep the application free. On the Catalyst Slate preview, sign-in is required. Anyone can create an account (public signup), and admins can also add users. Local development and the Playwright suite run without an account.
- Keep browser-only preferences in local IndexedDB. A signed-in user may explicitly save their date method and source date to their own Catalyst account. Never upload a browser-saved date automatically, or send device IDs, usage analytics, or additional health data.
- Keep developmental content and illustration mappings separate from UI code. Follow [the medical content policy](docs/MEDICAL_CONTENT_POLICY.md) before changing estimates, milestones, measurements, or wording.
- Use original or appropriately licensed illustration assets. Record provenance and review status in [the asset strategy](docs/ASSET_STRATEGY.md). An unreviewed asset must be labeled as illustrative. Never reuse an unrelated model to represent a new stage. Week illustrations live in `public/weeks/` (four views per week) and are mapped in `src/data/weekImages.ts`.
- Preserve responsive and keyboard operation, reduced-motion support, and readable contrast.
- Run `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:e2e` before proposing changes. Browser tests use the production build.
- Do not include secrets in source files, URLs, or browser environment variables. Catalyst deployment requires explicit approval.
