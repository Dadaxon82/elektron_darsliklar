// Procedural planet textures, drawn on a canvas in code. No third-party images are used.
// Maps are equirectangular; noise is sampled on the unit sphere so the seam at ±180° is invisible.

type RGB = [number, number, number]
type Canvas = HTMLCanvasElement | OffscreenCanvas
type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

export const SATURN_RING = [1.24, 2.27] as const // inner/outer edge in Saturn radii

// Runs in a worker (OffscreenCanvas) or, as a fallback, on the main thread.
const canvas = (w: number, h: number): Canvas => {
  if (typeof document === 'undefined') return new OffscreenCanvas(w, h)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
const ctx2d = (c: Canvas) => c.getContext('2d') as Ctx

function hash(x: number, y: number, z: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 144665) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

function noise(x: number, y: number, z: number, seed: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  const s = (v: number) => v * v * (3 - 2 * v)
  const u = s(x - xi), v = s(y - yi), w = s(z - zi)
  const l = (a: number, b: number, k: number) => a + (b - a) * k
  const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz, seed)
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v),
    l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v),
    w,
  )
}

export function fbm(x: number, y: number, z: number, seed = 1, oct = 5) {
  let a = 0.5, f = 1, sum = 0, norm = 0
  for (let i = 0; i < oct; i++) {
    sum += a * noise(x * f, y * f, z * f, seed + i * 17)
    norm += a
    a *= 0.5
    f *= 2.03
  }
  return sum / norm
}

const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
const smooth = (a: number, b: number, v: number) => {
  const k = clamp01((v - a) / (b - a))
  return k * k * (3 - 2 * k)
}

/** Calls px(lat, x, y, z) for every texel and returns RGBA. lat in radians. */
function paint(w: number, h: number, px: (lat: number, x: number, y: number, z: number, lon: number) => [number, number, number, number?]) {
  const c = canvas(w, h)
  const ctx = ctx2d(c)
  const img = ctx.createImageData(w, h)
  for (let j = 0; j < h; j++) {
    const lat = (0.5 - (j + 0.5) / h) * Math.PI
    const cl = Math.cos(lat), y = Math.sin(lat)
    for (let i = 0; i < w; i++) {
      const lon = ((i + 0.5) / w) * Math.PI * 2
      const [r, g, b, a = 255] = px(lat, cl * Math.cos(lon), y, cl * Math.sin(lon), lon)
      const o = (j * w + i) * 4
      img.data[o] = r
      img.data[o + 1] = g
      img.data[o + 2] = b
      img.data[o + 3] = a
    }
  }
  ctx.putImageData(img, 0, 0)
  return c
}

function craters(c: Canvas, n: number, seed: number, dark: string, light: string) {
  const ctx = ctx2d(c)
  for (let i = 0; i < n; i++) {
    const x = hash(i, 1, 0, seed) * c.width
    const y = (0.12 + 0.76 * hash(i, 2, 0, seed)) * c.height
    const r = (0.004 + Math.pow(hash(i, 3, 0, seed), 3) * 0.03) * c.width
    ctx.beginPath()
    ctx.ellipse(x, y, r, r * 0.92, 0, 0, Math.PI * 2)
    ctx.fillStyle = dark
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(x - r * 0.15, y - r * 0.15, r * 0.95, r * 0.88, 0, Math.PI * 0.9, Math.PI * 1.7)
    ctx.strokeStyle = light
    ctx.lineWidth = Math.max(1, r * 0.18)
    ctx.stroke()
  }
  return c
}

const bands = (lat: number, x: number, y: number, z: number, seed: number, k: number, turb: number) =>
  0.5 + 0.5 * Math.sin(lat * k + (fbm(x * 3, y * 9, z * 3, seed, 4) - 0.5) * turb)

export const textures: Record<string, () => Canvas> = {
  sun: () =>
    paint(512, 256, (_l, x, y, z) => {
      const n = fbm(x * 9, y * 9, z * 9, 3, 4)
      const g = fbm(x * 30, y * 30, z * 30, 9, 2)
      return mix(mix([255, 120, 20], [255, 205, 90], n), [255, 246, 200], g * 0.45).map((v) => Math.min(255, v)) as RGB
    }),
  merkuriy: () =>
    craters(
      paint(512, 256, (_l, x, y, z) => mix([92, 88, 84], [178, 172, 164], fbm(x * 4, y * 4, z * 4, 5))),
      220, 11, 'rgba(60,56,52,.35)', 'rgba(220,214,204,.28)',
    ),
  venera: () =>
    paint(512, 256, (lat, x, y, z) => {
      const n = fbm(x * 2 + fbm(x * 3, y * 3, z * 3, 8) * 2, y * 5, z * 2, 6)
      return mix([196, 150, 82], [245, 222, 170], n * 0.8 + 0.2 * Math.cos(lat * 3))
    }),
  yer: () =>
    paint(1024, 512, (lat, x, y, z) => {
      const al = Math.abs(lat)
      const n = fbm(x * 1.6, y * 1.6, z * 1.6, 21, 6)
      const land = n > 0.53
      const ice = al > 1.22 + (fbm(x * 6, y * 6, z * 6, 4) - 0.5) * 0.25
      if (ice) return [236, 242, 248]
      if (!land) return mix([10, 34, 92], [28, 86, 158], smooth(0.3, 0.53, n))
      const dry = smooth(0.05, 0.4, 1 - Math.abs(al - 0.4) * 3) * fbm(x * 5, y * 5, z * 5, 13)
      const base = mix([46, 98, 44], [92, 120, 56], fbm(x * 7, y * 7, z * 7, 2))
      return mix(mix(base, [196, 168, 112], dry * 1.6), [130, 120, 108], smooth(0.62, 0.72, n))
    }),
  clouds: () =>
    paint(1024, 512, (lat, x, y, z) => {
      const warp = fbm(x * 2, y * 2, z * 2, 31) * 1.8
      const n = fbm(x * 3 + warp, y * 6, z * 3 + warp, 33, 6)
      const belt = 0.6 + 0.4 * Math.abs(Math.sin(lat * 3))
      return [255, 255, 255, 235 * smooth(0.52, 0.74, n * belt + 0.1)]
    }),
  moon: () =>
    craters(
      paint(512, 256, (_l, x, y, z) => {
        const mare = smooth(0.55, 0.62, fbm(x * 1.8, y * 1.8, z * 1.8, 41))
        return mix(mix([150, 148, 144], [196, 194, 190], fbm(x * 6, y * 6, z * 6, 42)), [92, 92, 94], mare * 0.7)
      }),
      260, 43, 'rgba(70,70,72,.3)', 'rgba(230,230,228,.25)',
    ),
  mars: () =>
    paint(512, 256, (lat, x, y, z) => {
      if (Math.abs(lat) > 1.36 + (fbm(x * 8, y * 8, z * 8, 1) - 0.5) * 0.2) return [240, 232, 222]
      const n = fbm(x * 3, y * 3, z * 3, 51)
      return mix(mix([150, 62, 32], [214, 110, 62], fbm(x * 8, y * 8, z * 8, 52)), [86, 44, 30], smooth(0.55, 0.7, n))
    }),
  yupiter: () =>
    paint(1024, 512, (lat, x, y, z, lon) => {
      const b = bands(lat, x, y, z, 61, 22, 3.4)
      let c = mix(mix([168, 112, 72], [238, 220, 190], b), [196, 140, 92], fbm(x * 8, y * 20, z * 8, 62, 4) * 0.5)
      // Great Red Spot, about 22° south
      const d = Math.hypot((lon - 4.2) * 3.2, (lat + 0.38) * 9)
      if (d < 1) c = mix(c, [196, 92, 60], smooth(1, 0.35, d))
      return c
    }),
  saturn: () => paint(1024, 512, (lat, x, y, z) => mix(mix([186, 152, 102], [236, 216, 168], bands(lat, x, y, z, 71, 18, 1.6) * 0.45 + 0.4), [150, 120, 84], smooth(1.1, 1.5, Math.abs(lat)) * 0.6)),
  uran: () => paint(256, 128, (lat, x, y, z) => mix([142, 208, 218], [196, 236, 238], 0.6 * bands(lat, x, y, z, 81, 10, 0.6) + 0.2)),
  neptun: () =>
    paint(512, 256, (lat, x, y, z, lon) => {
      let c = mix([34, 64, 186], [92, 132, 232], bands(lat, x, y, z, 91, 14, 2))
      const d = Math.hypot((lon - 2) * 4, (lat + 0.35) * 10)
      if (d < 1) c = mix(c, [18, 30, 104], smooth(1, 0.3, d))
      return c
    }),
  ring: () => ringStrip(...SATURN_RING),
}

/** Saturn's rings as a radial strip (u = inner→outer edge), with the Cassini division. */
function ringStrip(inner: number, outer: number) {
  const c = canvas(1024, 1)
  const ctx = ctx2d(c)
  const img = ctx.createImageData(1024, 1)
  for (let i = 0; i < 1024; i++) {
    const r = inner + ((outer - inner) * i) / 1023 // in Saturn radii
    // C ring 1.24–1.53, B ring 1.53–1.95, Cassini division 1.95–2.03, A ring 2.03–2.27, Encke gap 2.21
    let a = r < 1.53 ? 0.09 : r < 1.95 ? 0.92 : r < 2.03 ? 0.06 : 0.7
    if (Math.abs(r - 2.214) < 0.006) a = 0.1
    a *= 0.82 + 0.18 * noise(i * 0.35, 0, 0, 5)
    const tone = r < 1.53 ? 0.75 : r < 1.95 ? 1 : 0.85
    img.data[i * 4] = 214 * tone + 30
    img.data[i * 4 + 1] = 192 * tone + 26
    img.data[i * 4 + 2] = 150 * tone + 20
    img.data[i * 4 + 3] = 255 * a
  }
  ctx.putImageData(img, 0, 0)
  return c
}

/** Soft radial glow for the Sun's corona and the selection halo. */
export function glow(inner: string, outer: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, inner)
  g.addColorStop(0.22, inner)
  g.addColorStop(0.45, outer)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  return c
}
