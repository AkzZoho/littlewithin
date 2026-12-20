// A small signed-distance sculpting kit. Shapes are blended with smooth unions
// into one continuous surface, then meshed with surface nets. The result has no
// seams between parts, which reads far more like soft tissue than separate
// primitives do.

export type Vec = [number, number, number]
export type Color = [number, number, number]
type Distance = (x: number, y: number, z: number) => number
/** A distance function with a bounding sphere, so far-away parts can be skipped. */
export interface Shape { distance: Distance; center: Vec; radius: number }

interface Part extends Shape {
  /** add: smooth union. sub: smooth subtraction. paint: colour only. */
  op: 'add' | 'sub' | 'paint'
  blend: number
  color?: Color
  /** Relative strength of this part's colour. */
  weight: number
}

export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const scale = (a: Vec, s: number): Vec => [a[0] * s, a[1] * s, a[2] * s]
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const length = (a: Vec) => Math.hypot(a[0], a[1], a[2])
export const normalize = (a: Vec): Vec => scale(a, 1 / (length(a) || 1))
export const lerp = (a: Vec, b: Vec, t: number): Vec => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
export const hex = (value: string): Color => {
  const n = parseInt(value.slice(1), 16)
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]
}

/** Rotates a vector around the z axis, then the y axis. */
export function rotate(v: Vec, aroundZ: number, aroundY = 0): Vec {
  const cz = Math.cos(aroundZ), sz = Math.sin(aroundZ)
  const x = v[0] * cz - v[1] * sz, y = v[0] * sz + v[1] * cz
  const cy = Math.cos(aroundY), sy = Math.sin(aroundY)
  return [x * cy + v[2] * sy, y, -x * sy + v[2] * cy]
}

/** An orthonormal frame whose first axis is `along` and whose second leans toward `hint`. */
export function frame(along: Vec, hint: Vec): [Vec, Vec, Vec] {
  const u = normalize(along)
  const w = normalize(cross(u, hint))
  return [u, cross(w, u), w]
}

function smoothMin(a: number, b: number, k: number) {
  if (k <= 0) return Math.min(a, b)
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}

export function sphere(c: Vec, r: number): Shape {
  return { center: c, radius: r, distance: (x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r }
}

/** An ellipsoid with optional axes (unit vectors for its x, y and z radii). */
export function ellipsoid(c: Vec, r: Vec, axes?: [Vec, Vec, Vec]): Shape {
  const [u, v, w] = axes ?? [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
  return { center: c, radius: Math.max(r[0], r[1], r[2]), distance: (x, y, z) => {
    const px = x - c[0], py = y - c[1], pz = z - c[2]
    const a = (px * u[0] + py * u[1] + pz * u[2]) / r[0]
    const b = (px * v[0] + py * v[1] + pz * v[2]) / r[1]
    const d = (px * w[0] + py * w[1] + pz * w[2]) / r[2]
    const k0 = Math.sqrt(a * a + b * b + d * d)
    const k1 = Math.sqrt(a * a / (r[0] * r[0]) + b * b / (r[1] * r[1]) + d * d / (r[2] * r[2]))
    return k1 === 0 ? -Math.min(r[0], r[1], r[2]) : k0 * (k0 - 1) / k1
  } }
}

/** A capsule whose radius changes from r1 at `a` to r2 at `b`. */
export function cone(a: Vec, b: Vec, r1: number, r2: number): Shape {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]
  const l2 = bx * bx + by * by + bz * bz
  const rr = r1 - r2
  const a2 = l2 - rr * rr
  const il2 = 1 / l2
  const signRR = Math.sign(rr) * rr * rr
  return {
    center: lerp(a, b, 0.5),
    radius: Math.sqrt(l2) / 2 + Math.max(r1, r2),
    distance: (x, y, z) => {
      const px = x - a[0], py = y - a[1], pz = z - a[2]
      const along = px * bx + py * by + pz * bz
      const beyond = along - l2
      const qx = px * l2 - bx * along, qy = py * l2 - by * along, qz = pz * l2 - bz * along
      const x2 = qx * qx + qy * qy + qz * qz
      const y2 = along * along * l2
      const z2 = beyond * beyond * l2
      const k = signRR * x2
      if (Math.sign(beyond) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2
      if (Math.sign(along) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1
      return (Math.sqrt(x2 * a2 * il2) + along * rr) * il2 - r1
    },
  }
}

export class Sculpt {
  private parts: Part[] = []

  add(shape: Shape, blend = 0, color?: Color, weight = 1) {
    this.parts.push({ ...shape, op: 'add', blend, color, weight })
    return this
  }

  carve(shape: Shape, blend = 0) {
    this.parts.push({ ...shape, op: 'sub', blend, weight: 0 })
    return this
  }

  /** Tints the surface near a shape without changing the surface. */
  paint(shape: Shape, color: Color, weight = 1) {
    this.parts.push({ ...shape, op: 'paint', blend: 0, color, weight })
    return this
  }

  distance(x: number, y: number, z: number) {
    let d = 1e9
    for (const part of this.parts) {
      if (part.op === 'paint') continue
      // A lower bound on this part's distance; skip parts that cannot change the result.
      const c = part.center
      const bound = Math.hypot(x - c[0], y - c[1], z - c[2]) - part.radius
      if (part.op === 'add') {
        if (bound >= d + part.blend) continue
        d = smoothMin(d, part.distance(x, y, z), part.blend)
      } else {
        if (bound >= -d + part.blend) continue
        d = -smoothMin(-d, part.distance(x, y, z), part.blend)
      }
    }
    return d
  }

  /** Blends the colours of nearby parts; `softness` is the blend width in model units. */
  color(x: number, y: number, z: number, softness: number): Color {
    let r = 0, g = 0, b = 0, total = 0
    const reach = softness * 9
    for (const part of this.parts) {
      if (!part.color) continue
      const c = part.center
      if (Math.hypot(x - c[0], y - c[1], z - c[2]) - part.radius > reach) continue
      const d = Math.max(0, part.distance(x, y, z))
      const w = part.weight * Math.exp(-d / softness)
      r += part.color[0] * w; g += part.color[1] * w; b += part.color[2] * w; total += w
    }
    return total > 0 ? [r / total, g / total, b / total] : [1, 1, 1]
  }
}

export interface Mesh { positions: Float32Array; colors: Float32Array; indices: Uint32Array }

/**
 * Meshes the zero surface of a sculpt with naive surface nets. An octree pass
 * fills the empty space far from the surface by interpolation, so only a thin
 * band around the surface is sampled at full resolution.
 */
export function meshSculpt(sculpt: Sculpt, min: Vec, max: Vec, cellSize: number, colorSoftness: number): Mesh {
  const top = 16
  const dims = [0, 1, 2].map((axis) => Math.ceil((max[axis] - min[axis]) / cellSize / top) * top + 1)
  const [nx, ny, nz] = dims
  const field = new Float32Array(nx * ny * nz).fill(NaN)
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k)
  const sample = (i: number, j: number, k: number) => {
    const n = at(i, j, k)
    let value = field[n]
    if (Number.isNaN(value)) {
      value = sculpt.distance(min[0] + i * cellSize, min[1] + j * cellSize, min[2] + k * cellSize)
      field[n] = value
    }
    return value
  }
  // The blended field is not an exact distance, so keep a margin.
  const safety = 1.6 * Math.sqrt(3) * cellSize
  const corners = new Float64Array(8)
  // Cells small enough to hold the surface; only these can produce vertices.
  const near: number[] = []
  const fill = (i0: number, j0: number, k0: number, size: number) => {
    let far = false
    for (let c = 0; c < 8; c++) {
      corners[c] = sample(i0 + (c & 1) * size, j0 + (c >> 1 & 1) * size, k0 + (c >> 2 & 1) * size)
      if (Math.abs(corners[c]) > safety * size) far = true
    }
    if (size === 1) { near.push(i0, j0, k0); return }
    if (far) {
      // Every point in this block is on the same side of the surface.
      const values = Array.from(corners)
      for (let k = 0; k <= size; k++) for (let j = 0; j <= size; j++) for (let i = 0; i <= size; i++) {
        const n = at(i0 + i, j0 + j, k0 + k)
        if (!Number.isNaN(field[n])) continue
        const u = i / size, v = j / size, w = k / size
        let value = 0
        for (let c = 0; c < 8; c++) value += values[c] * ((c & 1) ? u : 1 - u) * ((c >> 1 & 1) ? v : 1 - v) * ((c >> 2 & 1) ? w : 1 - w)
        field[n] = value
      }
      return
    }
    const half = size / 2
    for (let c = 0; c < 8; c++) fill(i0 + (c & 1) * half, j0 + (c >> 1 & 1) * half, k0 + (c >> 2 & 1) * half, half)
  }
  for (let k = 0; k < nz - 1; k += top) for (let j = 0; j < ny - 1; j += top) for (let i = 0; i < nx - 1; i += top) fill(i, j, k, top)

  // One vertex per cell that the surface crosses.
  const cellIndex = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1)
  const cellAt = (i: number, j: number, k: number) => i + (nx - 1) * (j + (ny - 1) * k)
  const positions: number[] = []
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
  const values = new Float64Array(8)
  for (let n = 0; n < near.length; n += 3) {
    const i = near[n], j = near[n + 1], k = near[n + 2]
    let mask = 0
    for (let c = 0; c < 8; c++) {
      values[c] = field[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2 & 1))]
      if (values[c] < 0) mask |= 1 << c
    }
    if (mask === 0 || mask === 255) continue
    let sx = 0, sy = 0, sz = 0, count = 0
    for (const [a, b] of edges) {
      if ((values[a] < 0) === (values[b] < 0)) continue
      const t = values[a] / (values[a] - values[b])
      sx += (a & 1) + ((b & 1) - (a & 1)) * t
      sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t
      sz += (a >> 2 & 1) + ((b >> 2 & 1) - (a >> 2 & 1)) * t
      count++
    }
    cellIndex[cellAt(i, j, k)] = positions.length / 3
    positions.push(min[0] + (i + sx / count) * cellSize, min[1] + (j + sy / count) * cellSize, min[2] + (k + sz / count) * cellSize)
  }

  // A quad around every grid edge that the surface crosses.
  const indices: number[] = []
  const quad = (a: number, b: number, c: number, d: number, outward: Vec) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return
    const p = (n: number): Vec => [positions[n * 3], positions[n * 3 + 1], positions[n * 3 + 2]]
    const normal = cross(sub(p(c), p(a)), sub(p(d), p(b)))
    if (dot(normal, outward) >= 0) indices.push(a, b, c, a, c, d)
    else indices.push(a, c, b, a, d, c)
  }
  for (let n = 0; n < near.length; n += 3) {
    const i = near[n], j = near[n + 1], k = near[n + 2]
    if (i === 0 || j === 0 || k === 0) continue
    const inside = field[at(i, j, k)] < 0
    if (inside !== (field[at(i + 1, j, k)] < 0)) {
      quad(cellIndex[cellAt(i, j, k)], cellIndex[cellAt(i, j - 1, k)], cellIndex[cellAt(i, j - 1, k - 1)], cellIndex[cellAt(i, j, k - 1)], [inside ? 1 : -1, 0, 0])
    }
    if (inside !== (field[at(i, j + 1, k)] < 0)) {
      quad(cellIndex[cellAt(i, j, k)], cellIndex[cellAt(i - 1, j, k)], cellIndex[cellAt(i - 1, j, k - 1)], cellIndex[cellAt(i, j, k - 1)], [0, inside ? 1 : -1, 0])
    }
    if (inside !== (field[at(i, j, k + 1)] < 0)) {
      quad(cellIndex[cellAt(i, j, k)], cellIndex[cellAt(i - 1, j, k)], cellIndex[cellAt(i - 1, j - 1, k)], cellIndex[cellAt(i, j - 1, k)], [0, 0, inside ? 1 : -1])
    }
  }

  const colors = new Float32Array(positions.length)
  for (let n = 0; n < positions.length; n += 3) {
    const color = sculpt.color(positions[n], positions[n + 1], positions[n + 2], colorSoftness)
    colors[n] = color[0]; colors[n + 1] = color[1]; colors[n + 2] = color[2]
  }
  return { positions: new Float32Array(positions), colors, indices: new Uint32Array(indices) }
}
