# Asset strategy

| Asset | Origin | Review |
| --- | --- | --- |
| `public/models/week-20.glb` | Original LittleWithin procedural sculpture generated using Blender 4.3 and `scripts/generate-illustration.py` | Illustrative placeholder. No anatomical validation or clinical approval. |
| Weeks 3–19 and 21–40 | Original LittleWithin procedural figures built at runtime by `src/components/ProceduralFigure.tsx` from the per-week parameters in `src/data/stages.ts` | Illustrative placeholders. Stylized proportions only; no anatomical validation or clinical approval. |
| `public/icons/*.png` | Original LittleWithin sprout generated using Pillow and `scripts/generate-icons.py` | Includes general-purpose and maskable icons. |
| DM Sans and Fraunces | Fontsource packages `@fontsource-variable/dm-sans` and `@fontsource-variable/fraunces` | SIL Open Font License 1.1. WOFF2 files are self-hosted. `public/fonts/dm-sans.woff2` is a copy used by the sign-in iframe stylesheet. |

The sculpture was assembled from original parametric forms. It uses no meshes, textures, or other material from a reference game, generic adult model, or newborn model.

## Introduce a new stage

1. Record asset authorship, original source, exact license terms, attribution, and allowed redistribution. Keep the editable source or a documented source link. Preserve required notices in the release.
2. Document the gestational dating convention, appropriate stage, anatomical review, framing, and known limitations. Keep a placeholder label until review is complete.
3. Export a self-contained GLB with glTF 2.0 materials. Normalize units, facing, and origin for the viewer; verify appearance and camera clearance through a full rotation.
4. Add the exact stage to the catalog. Verify first load, offline cache, and fallbacks. Use versioned filenames for revised models so cached copies never replace a new release.
5. Prefer embedded textures and optimized geometry. Test authored skeletal animation and morph targets on target devices. Compatible transitions require agreed skeletons, named targets, stable units, and their own tests.

Blender and Pillow are only needed when regenerating assets. The frontend build uses the checked-in binary files.
