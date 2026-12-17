# LittleWithin project instructions

- Use React, TypeScript, Vite, Tailwind CSS, and the existing Three.js integration. Keep the application free, usable without an account. Preserve the guest flow when account services are unavailable.
- Keep guest preferences in local IndexedDB. Only save a pregnancy date to Catalyst when a signed-in user explicitly saves it to their own account. Never log or transmit dates to analytics.
- Keep developmental content and model mappings separate from UI code. Follow [the medical content policy](docs/MEDICAL_CONTENT_POLICY.md) before changing estimates, milestones, measurements, or wording.
- Use original or appropriately licensed model assets. Record provenance and review status in [the asset strategy](docs/ASSET_STRATEGY.md). An unreviewed asset must be labeled as illustrative. Never reuse an unrelated model to represent a new stage.
- Preserve responsive and keyboard operation, reduced-motion support, readable contrast, and browsing without WebGL.
- Run `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:e2e` before proposing changes. Browser tests use the production build.
- Do not include secrets in source files, URLs, or browser environment variables. Catalyst deployment requires explicit approval.
