// Sculpts LittleWithin's original stage illustrations as one continuous surface.
// Proportions come from src/data/stages.ts. These remain illustrative forms
// without anatomical validation; see docs/ASSET_STRATEGY.md.

import type { StageForm } from '../data/stages'
import {
  add, cone, ellipsoid, frame, hex, lerp, meshSculpt, normalize, rotate, scale, Sculpt, sphere, sub,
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
}

const mixColor = (a: Color, b: Color, t: number): Color => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

function fetus({ week, head: R, limbs: l, fullness: f, detail: d }: Extract<StageForm, { kind: 'fetus' }>): Figure {
  // Early skin is thin and reddish; late skin is fuller and peach.
  const age = clamp((week - 9) / 31)
  const skin = mixColor(hex('#d8806f'), hex('#e3967a'), age)
  const deep = mixColor(hex('#c25e58'), hex('#cf7a68'), age)
  const blush = mixColor(hex('#d9766f'), hex('#e48d84'), age)
  const lip = hex('#c9625f')
  const pale = mixColor(skin, hex('#f3c7b4'), 0.55)
  const lidLine = hex('#9c4f4c')
  const s = new Sculpt()

  // Torso, curled forward.
  const chest: Vec = [0.04, 0.2, 0]
  const belly: Vec = [0.07 + 0.04 * f, -0.1, 0]
  const pelvis: Vec = [-0.02, -0.33, 0]
  s.add(ellipsoid(chest, [0.24 * f + 0.02, 0.27, 0.24 * f + 0.02], [rotate([1, 0, 0], 0.28), rotate([0, 1, 0], 0.28), [0, 0, 1]]), 0, skin)
  s.add(ellipsoid(belly, [0.27 * f, 0.27, 0.26 * f]), 0.16, skin)
  s.add(ellipsoid(pelvis, [0.22 * f, 0.19, 0.25 * f]), 0.14, skin)
  // Upper back and shoulders.
  s.add(ellipsoid([-0.05, 0.27, 0], [0.14, 0.18, 0.2 * f]), 0.16, skin)
  for (const side of [1, -1]) s.add(sphere([0.02, 0.37, side * 0.2 * f], 0.1 * f + 0.01), 0.1, skin)

  // Head, nodding toward the chest. Local +x looks forward, +y up.
  const nod = 0.42 - 0.08 * age
  const H: Vec = [0.15 + R * 0.42, 0.4 + R * 0.82, 0]
  const at = (x: number, y: number, z: number): Vec => add(H, scale(rotate([x, y, z], -nod), R))
  const axes = (turn = 0): [Vec, Vec, Vec] => [rotate([1, 0, 0], -nod + turn), rotate([0, 1, 0], -nod + turn), [0, 0, 1]]
  const fullCheek = 0.28 + 0.1 * age

  s.add(cone([0.06, 0.38, 0], at(-0.15, -0.72, 0), 0.15 * f, 0.36 * R), 0.15, skin)
  s.add(ellipsoid(at(-0.06, 0.08, 0), [R * 1.0, R * 0.94, R * 0.86], axes()), 0.12, skin)
  s.add(ellipsoid(at(0.48, -0.42, 0), [R * 0.52, R * 0.48, R * 0.62], axes()), R * 0.3, skin)
  const face = (x: number, y: number, z: number) => at(x + 0.06, y, z)
  // Brow, nose, cheeks, chin.
  s.add(ellipsoid(face(0.8, 0.14, 0), [R * 0.14, R * 0.14, R * 0.5], axes()), R * 0.12, skin)
  for (const side of [1, -1]) s.add(sphere(face(0.55, -0.42, side * 0.38), R * fullCheek), R * 0.2, skin)
  s.add(ellipsoid(face(0.94, -0.18, 0), [R * 0.1, R * 0.2, R * 0.12], axes(0.3)), R * 0.1, skin)
  s.add(ellipsoid(face(0.98, -0.33, 0), [R * 0.11 * (0.6 + 0.4 * d), R * 0.09, R * 0.18], axes()), R * 0.08, skin)
  s.add(sphere(face(0.78, -0.8, 0), R * 0.17), R * 0.16, skin)
  // Eye sockets and closed lids.
  for (const side of [1, -1]) {
    s.carve(sphere(face(0.93, 0.0, side * 0.35), R * 0.13), R * 0.1)
    s.add(ellipsoid(face(0.78, -0.04, side * 0.35), [R * 0.14, R * 0.12, R * 0.17], axes()), R * 0.06, skin)
    if (d > 0) s.paint(ellipsoid(face(0.9, -0.06, side * 0.35), [R * 0.05, R * 0.012 + 0.004, R * 0.14], axes(0.1)), lidLine, 1.2 * d)
  }
  // Lips and mouth.
  if (d > 0) {
    s.add(ellipsoid(face(0.95, -0.5, 0), [R * 0.09, R * 0.06, R * 0.19], axes()), R * 0.05, lip, 0.8)
    s.add(ellipsoid(face(0.91, -0.62, 0), [R * 0.08, R * 0.065, R * 0.16], axes()), R * 0.05, lip, 0.8)
    s.carve(ellipsoid(face(1.0, -0.56, 0), [R * 0.12, R * 0.012, R * 0.17], axes()), R * 0.03)
    s.paint(ellipsoid(face(0.98, -0.56, 0), [R * 0.03, R * 0.02, R * 0.15], axes()), hex('#8f4646'), 0.8)
  }
  // Cheeks blush.
  for (const side of [1, -1]) s.paint(sphere(face(0.72, -0.38, side * 0.48), R * 0.2), blush, 0.5)
  // Ears, low on the head early, with a folded rim.
  for (const side of [1, -1]) {
    const ear = at(-0.1, -0.22 + 0.08 * age, side * 0.85)
    const earAxes: [Vec, Vec, Vec] = [rotate([1, 0, 0], -nod - 0.2), rotate([0, 1, 0], -nod - 0.2), [0, 0, 1]]
    const size = 0.6 + 0.4 * d
    s.add(ellipsoid(ear, [R * 0.2 * size, R * 0.3 * size, R * 0.08], earAxes), R * 0.06, deep, 0.7)
    s.carve(ellipsoid(add(ear, [0, 0, side * R * 0.07]), [R * 0.12 * size, R * 0.2 * size, R * 0.06], earAxes), R * 0.03)
    s.add(ellipsoid(add(ear, [R * 0.02, -R * 0.03, side * R * 0.02]), [R * 0.07 * size, R * 0.09 * size, R * 0.05], earAxes), R * 0.03, deep, 0.7)
  }

  // Arms fold up so the hands rest near the face.
  for (const side of [1, -1] as const) {
    const shoulder: Vec = [0.04, 0.36, side * 0.24 * f]
    const elbow: Vec = [0.2 + 0.06 * l, 0.36 - 0.34 * l, side * (0.3 * f + 0.02)]
    const wrist: Vec = add(at(0.78, -1.22, 0), [0, -0.02, side * (0.13 + 0.04 * f)])
    s.add(cone(shoulder, elbow, 0.115 * f, 0.09 * f), 0.08, skin)
    s.add(cone(elbow, wrist, 0.09 * f, 0.065 * f), 0.05, skin)
    s.paint(sphere(elbow, 0.05), deep, 0.4)
    hand(s, wrist, normalize(sub(wrist, elbow)), [0, 0, -side], 0.14 + 0.07 * l, f, d, skin, pale)
  }

  // Legs fold up toward the chest, feet crossed in front.
  for (const side of [1, -1] as const) {
    const hip: Vec = [-0.01, -0.33, side * 0.15 * f]
    const knee: Vec = [0.12 + 0.34 * l, -0.04 + 0.1 * l, side * (0.2 * f + 0.02)]
    const ankle: Vec = [knee[0] - 0.05 * l, knee[1] - 0.42 * l, side * (0.09 + 0.03 * f)]
    s.add(cone(hip, knee, 0.17 * f, 0.11 * f), 0.09, skin)
    s.add(cone(knee, ankle, 0.1 * f, 0.07 * f), 0.05, skin)
    // Calf.
    s.add(ellipsoid(lerp(knee, ankle, 0.38), [0.15 * l, 0.1 * f, 0.09 * f], frame(sub(ankle, knee), [1, 0, 0])), 0.05, skin)
    s.paint(sphere(knee, 0.06), deep, 0.4)
    foot(s, ankle, side, 0.15 + 0.08 * l, f, d, skin, pale)
  }

  // Umbilical cord, coiling down from the belly between the legs.
  const navel: Vec = [belly[0] + 0.22 * f, -0.17, 0]
  s.paint(sphere(navel, 0.04), deep, 0.6)
  const cord: Cord = {
    radius: 0.032 + 0.012 * age,
    points: [
      add(navel, [-0.03, 0, 0]), add(navel, [0.07, -0.04, 0.03]), [navel[0] + 0.12, -0.28, 0.12], [navel[0] + 0.02, -0.48, 0.2],
      [navel[0] - 0.18, -0.6, 0.1], [navel[0] - 0.36, -0.58, -0.12], [navel[0] - 0.5, -0.78, -0.3], [navel[0] - 0.55, -1.1, -0.5],
    ],
  }

  const body = meshSculpt(s, [-0.75, -0.95, -0.7], [0.75 + R * 0.9, 0.55 + R * 2.1, 0.7], 0.0115, 0.025)
  return { body, cord, shells: [], cells: [], thinness: 1 - age }
}

/** A loosely curled hand. `palm` points the way the palm faces. */
function hand(s: Sculpt, wrist: Vec, along: Vec, palm: Vec, size: number, f: number, d: number, skin: Color, pale: Color) {
  const [u, v, w] = frame(along, palm)
  const p = (a: number, b: number, c: number): Vec => add(wrist, add(scale(u, a * size), add(scale(v, b * size), scale(w, c * size))))
  s.add(ellipsoid(p(0.32, 0, 0), [size * 0.34, size * 0.14, size * 0.3], [u, v, w]), 0.03, skin)
  s.paint(ellipsoid(p(0.32, 0.12, 0), [size * 0.25, size * 0.05, size * 0.22], [u, v, w]), pale, 0.5)
  const fingers = d > 0.2 ? 4 : 0
  for (let n = 0; n < fingers; n++) {
    const across = (n - 1.5) * 0.17
    const length = [0.92, 1, 0.95, 0.75][n]
    const r = size * 0.095 * (0.9 + 0.1 * f) * (n === 3 ? 0.85 : 1)
    const knuckle = p(0.6, 0.02, across)
    const middle = p(0.6 + 0.22 * length, 0.1, across * 1.05)
    const tip = p(0.62 + 0.24 * length, 0.28 * length, across * 1.05)
    s.add(cone(knuckle, middle, r, r * 0.9), size * 0.04, skin)
    s.add(cone(middle, tip, r * 0.9, r * 0.75), size * 0.03, skin)
    s.paint(sphere(tip, r * 0.8), pale, 0.8)
  }
  if (fingers) {
    const base = p(0.2, 0.08, -0.26)
    const joint = p(0.42, 0.2, -0.32)
    const tip = p(0.58, 0.3, -0.24)
    s.add(cone(base, joint, size * 0.1, size * 0.085), size * 0.06, skin)
    s.add(cone(joint, tip, size * 0.085, size * 0.07), size * 0.03, skin)
  } else {
    // Before the fingers separate, the hand is a soft paddle.
    s.add(ellipsoid(p(0.62, 0.05, 0), [size * 0.3, size * 0.1, size * 0.3], [u, v, w]), size * 0.12, skin)
  }
}

function foot(s: Sculpt, ankle: Vec, side: 1 | -1, size: number, f: number, d: number, skin: Color, pale: Color) {
  const [u, v, w] = frame([0.85, 0.35, -side * 0.35], [0, 1, 0])
  const p = (a: number, b: number, c: number): Vec => add(ankle, add(scale(u, a * size), add(scale(v, b * size), scale(w, c * size))))
  s.add(sphere(p(-0.08, -0.05, 0), size * 0.22 * (0.85 + 0.15 * f)), 0.03, skin)
  s.add(ellipsoid(p(0.38, -0.05, 0), [size * 0.48, size * 0.17 * (0.85 + 0.15 * f), size * 0.25], [u, v, w]), size * 0.12, skin)
  s.paint(ellipsoid(p(0.38, -0.2, 0), [size * 0.4, size * 0.05, size * 0.2], [u, v, w]), pale, 0.6)
  if (d > 0.3) {
    for (let n = 0; n < 5; n++) {
      const across = (n - 2) * 0.115 * side * -1
      const r = size * (n === 0 ? 0.09 : 0.065 - n * 0.004)
      const toe = p(0.86 - Math.abs(n - 0.6) * 0.05, -0.02, across + side * -0.02)
      s.add(sphere(toe, r), size * 0.05, skin)
    }
  }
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
