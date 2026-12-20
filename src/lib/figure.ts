// Builds LittleWithin's original stage illustrations as one continuous surface.
// Proportions come from src/data/stages.ts. These remain illustrative forms
// without anatomical validation; see docs/ASSET_STRATEGY.md.

import type { StageForm } from '../data/stages'
import {
  add, cone, cross, ellipsoid, hex, lerp, meshSculpt, normalize, rotate, scale, Sculpt, sphere, sub,
  type Color, type Mesh, type Vec,
} from './sculpt'

export interface Cord { points: Vec[]; radius: number }
export interface Figure {
  body: Mesh
  /** Umbilical cord, as a path for a tube. */
  cord?: Cord
  /** Translucent spheres such as the yolk sac or the zona pellucida. */
  shells: { center: Vec; radius: number; color: string; opacity: number }[]
  /** Separate cells for the earliest stages. */
  cells: { center: Vec; radius: number }[]
  /** Skin translucency, from very thin early skin to fuller late skin. */
  thinness: number
  /** Below 1, the body is see-through, as for the blastocyst's outer layer. */
  opacity?: number
  /** Turn around the vertical axis for the default view; a fetus shows its face three-quarters on. */
  facing?: number
}

const mixColor = (a: Color, b: Color, t: number): Color => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

/**
 * A simple, friendly stylized baby: a round head, an egg-shaped body and
 * rounded limbs, with closed eyes and rosy cheeks. Its proportions still
 * follow the stage, so the head is relatively larger in earlier weeks.
 */
function fetus({ week, head, limbs: l, fullness: f }: Extract<StageForm, { kind: 'fetus' }>): Figure {
  const age = clamp((week - 9) / 31)
  const skin = mixColor(hex('#ec9c84'), hex('#f2ab92'), age)
  const cheek = hex('#ef8a80')
  const lid = hex('#7a3f3a')
  const s = new Sculpt()
  const join = 0.025

  // Body: an egg, leaning slightly forward.
  const bodyZ = 0.28 * f + 0.05
  s.add(ellipsoid([0, -0.18, 0], [0.3 * f + 0.05, 0.44, bodyZ], [rotate([1, 0, 0], 0.12), rotate([0, 1, 0], 0.12), [0, 0, 1]]), 0, skin)

  // Head, relatively larger in earlier weeks.
  const R = head * 1.08
  const H: Vec = [0.13, 0.24 + R * 0.5, 0]
  const onHead = (x: number, y: number, z: number): Vec => add(H, scale(normalize([x, y, z]), R))
  s.add(ellipsoid(H, [R, R * 0.96, R * 0.96]), 0.06, skin)
  s.add(sphere(onHead(1, -0.14, 0), R * 0.08), 0.03, skin)
  for (const side of [1, -1]) {
    // Closed eyes: a short dark line in a shallow crease.
    const eye = onHead(0.92, 0.04, side * 0.4)
    const out = normalize(sub(eye, H))
    const along = normalize(cross(out, [0, 1, 0]))
    s.carve(ellipsoid(eye, [R * 0.03, R * 0.022, R * 0.13], [out, [0, 1, 0], along]), R * 0.02)
    s.paint(ellipsoid(eye, [R * 0.06, R * 0.04, R * 0.14], [out, [0, 1, 0], along]), lid, 2)
    s.paint(sphere(onHead(0.82, -0.26, side * 0.52), R * 0.15), cheek, 1.6)
    s.add(ellipsoid(add(H, [-0.04 * R, 0, side * R * 0.93]), [R * 0.15, R * 0.22, R * 0.1]), 0.02, skin)
  }

  // Arms, curled up so the hands rest under the chin.
  const armR = 0.055 + 0.02 * f
  for (const side of [1, -1]) {
    const shoulder: Vec = [0.04, 0.1, side * (bodyZ - 0.02)]
    const elbow: Vec = [0.04 + 0.2 * l, 0.1 - 0.24 * l, side * (bodyZ + 0.02)]
    const wrist: Vec = [H[0] + R * 0.55, H[1] - R * 0.78, side * 0.12]
    s.add(cone(shoulder, elbow, armR, armR * 0.9), join, skin)
    s.add(cone(elbow, wrist, armR * 0.9, armR * 0.8), join, skin)
    const hand = 0.8 + 0.2 * l
    s.add(ellipsoid(add(wrist, [0.02, 0.04, -side * 0.02]), [0.08 * hand, 0.07 * hand, 0.06 * hand]), join, skin)
  }

  // Legs folded up in front, feet tucked below.
  const thighR = 0.07 + 0.035 * f
  const shinR = 0.055 + 0.028 * f
  for (const side of [1, -1]) {
    const hip: Vec = [0, -0.42, side * 0.16]
    const knee: Vec = [0.08 + 0.28 * l, -0.42 + 0.3 * l, side * (0.16 + 0.06 * f)]
    const ankle: Vec = [knee[0] - 0.06, knee[1] - 0.43 * l, side * 0.1]
    s.add(cone(hip, knee, thighR, thighR * 0.92), join, skin)
    s.add(cone(knee, ankle, shinR, shinR * 0.85), join, skin)
    const foot = 0.8 + 0.2 * l
    s.add(ellipsoid(add(ankle, [0.1 * foot, -0.05, -side * 0.02]), [0.13 * foot, 0.06 * foot, 0.07 * foot]), join, skin)
  }

  const reach = Math.max(R, 0.45) + 0.12
  const body = meshSculpt(s, [-0.6, -0.8, -reach], [H[0] + R + 0.12, H[1] + R + 0.08, reach], 0.011, 0.012)
  return { body, shells: [], cells: [], thinness: 1 - age, facing: -0.6 }
}

function embryo({ week, curl, limbBuds, eye, tail }: Extract<StageForm, { kind: 'embryo' }>): Figure {
  const tissue = hex('#e39b92')
  const dark = hex('#b8505a')
  const s = new Sculpt()
  const arc = 0.5
  const end = 0.7 + 0.3 * tail
  const along = (t: number): Vec => {
    const angle = Math.PI * 0.62 - t * Math.PI * 1.55 * curl
    return [Math.cos(angle) * arc, Math.sin(angle) * arc, 0]
  }
  const radiusAt = (t: number) => 0.22 * Math.cos(Math.min(1, t / end) * Math.PI / 2) ** 0.7 + 0.014
  const steps = 18
  for (let n = 0; n < steps; n++) {
    const t0 = (n / steps) * end, t1 = ((n + 1) / steps) * end
    s.add(cone(along(t0), along(t1), radiusAt(t0), radiusAt(t1)), 0.03, tissue)
  }
  // Somites along the back.
  if (week <= 7) {
    for (let n = 2; n < 14; n++) {
      const t = (n / 16) * end
      const p = along(t)
      const out = normalize(p)
      s.add(sphere(add(p, scale(out, radiusAt(t) * 0.78)), radiusAt(t) * 0.32), 0.03, tissue)
    }
  }
  // Head with forebrain and midbrain bulges.
  const start = along(0)
  const head: Vec = [start[0] * 0.55, start[1] * 0.72, 0]
  const g = clamp((week - 5) / 3)
  s.add(ellipsoid(head, [0.3, 0.28, 0.25]), 0.08, tissue)
  s.add(sphere(add(head, [0.08, 0.14, 0]), 0.2 + 0.03 * g), 0.08, tissue)
  s.add(sphere(add(head, [-0.12, -0.06, 0]), 0.17), 0.08, tissue)
  // Pharyngeal arches below the head, fading as the face forms.
  for (let n = 0; n < 3; n++) {
    s.add(ellipsoid(add(head, [-0.04 + n * 0.08, -0.25 - n * 0.06, 0]), [0.05, 0.035, 0.2 - n * 0.03]), 0.04 * (1 + g), tissue)
  }
  // Heart and liver bulge.
  const chest = along(0.32 * end)
  s.add(sphere(scale(chest, 0.62), 0.2), 0.12, hex('#d4777a'))
  s.paint(sphere(scale(chest, 0.55), 0.18), dark, 0.6)
  // Pigmented eye.
  if (eye > 0) {
    for (const side of [1, -1]) {
      s.paint(sphere(add(head, [-0.13, 0.0, side * 0.25]), 0.035 * eye), hex('#2e1822'), 3)
    }
  }
  // Limb buds become paddles.
  const bud = (t: number, size: number) => {
    const p = along(t * end)
    const r = radiusAt(t * end)
    for (const side of [1, -1]) {
      const base = add(scale(p, 0.92), [0, 0, side * r * 0.75])
      const tip = add(base, add(scale(normalize(p), -size * 0.3), [0, -size * 0.6, side * size * 0.6]))
      s.add(cone(base, tip, 0.06, 0.04 + 0.03 * limbBuds), 0.05, tissue)
      if (limbBuds > 0.6) s.add(ellipsoid(tip, [0.07, 0.06, 0.035]), 0.03, tissue)
    }
  }
  if (limbBuds > 0) bud(0.38, 0.06 + 0.14 * limbBuds)
  if (limbBuds > 0.25) bud(0.66, 0.05 + 0.12 * limbBuds)

  const body = meshSculpt(s, [-0.85, -0.85, -0.6], [0.85, 0.85, 0.6], 0.012, 0.03)
  // Yolk sac on a thin stalk.
  const stalk = add(scale(chest, 0.25), [0.02, -0.08, -0.28])
  const sac = add(stalk, [0.02, -0.16, -0.3])
  const cord: Cord = { radius: 0.025, points: [scale(chest, 0.4), lerp(scale(chest, 0.4), stalk, 0.5), stalk, lerp(stalk, sac, 0.5)] }
  return {
    body,
    cord,
    shells: [{ center: sac, radius: 0.22 - 0.04 * g, color: '#f7d89a', opacity: 0.42 }],
    cells: [],
    thinness: 1,
  }
}

function cells({ cells: count, hollow }: Extract<StageForm, { kind: 'cells' }>): Figure {
  const golden = Math.PI * (3 - Math.sqrt(5))
  const ring = (n: number, radius: number): Vec[] => Array.from({ length: n }, (_, index) => {
    const y = 1 - (index / Math.max(1, n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    return [Math.cos(golden * index) * r * radius, y * radius, Math.sin(golden * index) * r * radius]
  })
  if (!hollow) {
    return {
      body: { positions: new Float32Array(), colors: new Float32Array(), indices: new Uint32Array() },
      shells: [{ center: [0, 0, 0], radius: 0.62, color: '#f6d9e6', opacity: 0.2 }],
      cells: ring(count, 0.3).map((center) => ({ center, radius: 0.22 })),
      thinness: 1,
    }
  }
  // Blastocyst: a thin shell of cells around a cavity, with an inner cell mass.
  const s = new Sculpt()
  const shell = hex('#e9a79e')
  s.add(sphere([0, 0, 0], 0.72), 0, shell)
  s.carve(sphere([0, 0, 0], 0.66), 0.02)
  for (const center of ring(count, 0.69)) s.add(sphere(center, 0.06), 0.05, shell)
  const body = meshSculpt(s, [-0.85, -0.85, -0.85], [0.85, 0.85, 0.85], 0.014, 0.03)
  return {
    body,
    opacity: 0.5,
    shells: [{ center: [0, 0, 0], radius: 0.86, color: '#f6d9e6', opacity: 0.14 }],
    cells: ring(9, 0.13).map((center) => ({ center: add(center, [-0.4, 0.24, 0.12]), radius: 0.13 })),
    thinness: 1,
  }
}

/** Builds the sculpted figure for a stage. This takes a moment, so the app runs it in a worker. */
export function buildFigure(stage: StageForm): Figure {
  return stage.kind === 'fetus' ? fetus(stage) : stage.kind === 'embryo' ? embryo(stage) : cells(stage)
}
