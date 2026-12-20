# Asset strategy

| Asset | Origin | Review |
| --- | --- | --- |
| `public/weeks/week-NN-{front,quarter,side,back}.webp`, weeks 03–40 | The four views (front, left side, back, three-quarter) from each week's fetal development reference sheet. Supplied by the project owner as a 39-page PDF of AI-generated reference sheets (Google Gemini); the project owner states they hold a license to use these images. Week 8 instead comes from a separate week 8 sheet the project owner supplied as an image. Each figure was cropped from its sheet, the surrounding paper set to pure white (scale bars and labels removed), and saved as a 720 × 720 WebP. The viewer blends the white away with a CSS multiply blend on a light background. These are what the viewer shows. | Illustrative only. Not reviewed against clinical references or approved. Keep the license record with the project owner. Ship revised images under a new cache name in `scripts/service-worker.js` (`littlewithin-weeks-v1`) so cached copies are replaced. |
| `public/icons/*.png` | Original LittleWithin sprout generated using Pillow and `scripts/generate-icons.py` | Includes general-purpose and maskable icons. |
| DM Sans and Fraunces | Fontsource packages `@fontsource-variable/dm-sans` and `@fontsource-variable/fraunces` | SIL Open Font License 1.1. WOFF2 files are self-hosted. `public/fonts/dm-sans.woff2` is a copy used by the sign-in iframe stylesheet. |

## Replace or add a week illustration

1. Record authorship, source, exact license terms, attribution, and allowed redistribution. Keep the source sheet or a documented source link.
2. Document the gestational dating convention, anatomical review, and known limitations. Keep the "illustrative" label until review is complete.
3. Provide all four views (front, three-quarter, side, back) as `public/weeks/week-NN-{view}.webp`: the figure centered on pure white, about 720 × 720, with no labels or scale bars.
4. Change the cache name in `scripts/service-worker.js` (`littlewithin-weeks-v1`) so cached copies of the old images are replaced.
5. Check the week in the viewer from every angle, and run the unit and browser tests.

Pillow is only needed when regenerating the icons. The frontend build uses the checked-in image files.
