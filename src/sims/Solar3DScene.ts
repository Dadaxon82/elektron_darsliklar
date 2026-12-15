import * as THREE from 'three'
import type { Planet } from '../data/planets'
import { glow, SATURN_RING, textures } from './solarTextures'

// Illustrative scale: real distances and sizes would make the inner planets invisible.
// Orbit radius grows with √AU, planet radius with √diameter. Periods, tilts and spin directions are real.
const orbitR = (au: number) => 8 + 17 * Math.sqrt(au)
const bodyR = (km: number) => 0.95 * Math.sqrt(km / 12742)
const SUN_R = 5
const MOON = { r: 0.26, orbit: 1.7, period: 27.32 }

interface Body {
  id: string
  name: string
  r: number
  orbit: number
  period: number
  dayHours: number
  phase: number
  pivot: THREE.Group // moves along the orbit
  tilt: THREE.Group // axial tilt
  mesh: THREE.Mesh // spins
  clouds?: THREE.Mesh
  moon?: THREE.Mesh
  line?: THREE.LineLoop
  label: HTMLDivElement
}

export interface SceneOpts {
  host: HTMLElement
  labelLayer: HTMLElement
  planets: Planet[]
  sunName: string
  reduced: boolean
  onHover: (id: string | null) => void
  onSelect: (id: string | null) => void
}

const atmosphere = (color: THREE.Color, power: number) =>
  new THREE.ShaderMaterial({
    uniforms: { c: { value: color }, p: { value: power } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vW; varying vec3 vWN;
      void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vWN = normalize(mat3(modelMatrix) * normal);
      vN = normalize(normalMatrix * normal); vec4 mv = viewMatrix * w; vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 c; uniform float p; varying vec3 vN; varying vec3 vV; varying vec3 vW; varying vec3 vWN;
      void main(){ float f = pow(1.0 - abs(dot(vN, vV)), p); float lit = smoothstep(-0.35, 0.5, dot(vWN, normalize(-vW)));
      gl_FragColor = vec4(c * f * lit, f * lit); }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })

export class SolarScene {
  days = 0
  playing = true
  speed = 20 // simulated days per second
  private o: SceneOpts
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(40, 1, 0.1, 4000)
  private bodies: Body[] = []
  private sunLabel: HTMLDivElement
  private sunMesh!: THREE.Mesh
  private corona: THREE.Sprite[] = []
  private cam = { r: 160, theta: 0.6, phi: 1.08, target: new THREE.Vector3() }
  private want = { r: 160, theta: 0.6, phi: 1.08, target: new THREE.Vector3() }
  private selected: Body | null = null
  private hovered: string | null = null
  private showLabels = true
  private overviewMode = true
  private raf = 0
  private last = 0
  private visible = true
  private drag: { id: number; x: number; y: number; moved: boolean } | null = null
  private ro: ResizeObserver
  private jobs = new Map<string, (c: HTMLCanvasElement) => void>()
  private worker: Worker | null = null
  private disposed = false
  private v = new THREE.Vector3()
  private offset = new THREE.Vector3() // camera target minus the followed planet, eases to 0

  constructor(o: SceneOpts) {
    this.o = o
    const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    r.setPixelRatio(Math.min(devicePixelRatio, 2))
    r.outputColorSpace = THREE.SRGBColorSpace
    r.toneMapping = THREE.ACESFilmicToneMapping
    r.toneMappingExposure = 1.15
    r.domElement.className = 'absolute inset-0 h-full w-full'
    r.domElement.style.touchAction = 'pan-y' // vertical swipes keep scrolling the page
    o.host.appendChild(r.domElement)
    this.renderer = r

    this.scene.background = new THREE.Color('#03050b')
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.12))
    this.scene.add(new THREE.PointLight(0xfff4e0, 3.2, 0, 0))
    this.stars()
    this.sun()
    this.sunLabel = this.label(o.sunName)
    for (const [i, p] of o.planets.entries()) this.planet(p, i)
    this.loadTextures()

    const el = r.domElement
    el.addEventListener('pointerdown', this.down)
    el.addEventListener('pointermove', this.move)
    el.addEventListener('pointerup', this.up)
    el.addEventListener('pointercancel', this.cancel)
    el.addEventListener('pointerleave', this.leave)
    el.addEventListener('wheel', this.wheel, { passive: false })
    document.addEventListener('visibilitychange', this.kick)
    this.ro = new ResizeObserver(() => this.resize())
    this.ro.observe(o.host)
    this.resize()
  }

  // ---------- building ----------
  private label(text: string) {
    const d = document.createElement('div')
    d.className = 'solar-label'
    d.textContent = text
    this.o.labelLayer.appendChild(d)
    return d
  }

  private stars() {
    const n = 2600, pos = new Float32Array(n * 3), col = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u)
      pos.set([Math.cos(a) * s * 1400, u * 1400, Math.sin(a) * s * 1400], i * 3)
      const b = 0.35 + Math.random() ** 3 * 0.65, warm = Math.random()
      col.set([b * (0.85 + 0.15 * warm), b * 0.92, b * (1 - 0.15 * warm)], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    this.scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, depthWrite: false })))
  }

  private sun() {
    const mat = new THREE.MeshBasicMaterial({ color: '#ffb347' })
    mat.toneMapped = false
    this.sunMesh = new THREE.Mesh(new THREE.SphereGeometry(SUN_R, 64, 32), mat)
    this.scene.add(this.sunMesh)
    for (const [scale, inner, outer] of [
      [SUN_R * 4.2, 'rgba(255,214,140,.85)', 'rgba(255,150,50,.22)'],
      [SUN_R * 11, 'rgba(255,190,110,.22)', 'rgba(255,120,40,.05)'],
    ] as const) {
      const tex = new THREE.CanvasTexture(glow(inner, outer))
      tex.colorSpace = THREE.SRGBColorSpace
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }))
      s.scale.setScalar(scale)
      this.corona.push(s)
      this.scene.add(s)
    }
    this.jobs.set('sun', (c) => this.texture(mat, c))
  }

  private planet(p: Planet, i: number) {
    const r = bodyR(p.diameterKm), orbit = orbitR(p.distanceAU)
    const pivot = new THREE.Group(), tilt = new THREE.Group()
    tilt.rotation.z = THREE.MathUtils.degToRad(p.tiltDeg)
    const mat = new THREE.MeshStandardMaterial({ color: p.color, roughness: 1, metalness: 0 })
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 32), mat)
    tilt.add(mesh)
    pivot.add(tilt)
    this.scene.add(pivot)
    this.jobs.set(p.id, (c) => this.texture(mat, c))
    const b: Body = { id: p.id, name: p.name, r, orbit, period: p.periodDays, dayHours: p.dayHours, phase: (i * 2.4) % (Math.PI * 2), pivot, tilt, mesh, label: this.label(p.name) }

    if (p.id === 'yer') {
      const cm = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0, depthWrite: false, roughness: 1 })
      b.clouds = new THREE.Mesh(new THREE.SphereGeometry(r * 1.015, 64, 32), cm)
      tilt.add(b.clouds)
      this.jobs.set('clouds', (c) => { this.texture(cm, c); cm.opacity = 0.9 })
      tilt.add(new THREE.Mesh(new THREE.SphereGeometry(r * 1.07, 64, 32), atmosphere(new THREE.Color('#5fa2ff'), 2.6)))
      const mm = new THREE.MeshStandardMaterial({ color: '#9a9894', roughness: 1 })
      b.moon = new THREE.Mesh(new THREE.SphereGeometry(MOON.r, 32, 16), mm)
      pivot.add(b.moon)
      this.jobs.set('moon', (c) => this.texture(mm, c))
    }
    if (p.id === 'venera') tilt.add(new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 48, 24), atmosphere(new THREE.Color('#ffd79a'), 3)))
    if (p.id === 'saturn') {
      const [a, z] = SATURN_RING
      const g = new THREE.RingGeometry(r * a, r * z, 160, 1)
      const uv = g.attributes.uv, ps = g.attributes.position
      for (let k = 0; k < uv.count; k++) uv.setXY(k, (Math.hypot(ps.getX(k), ps.getY(k)) / r - a) / (z - a), 0.5)
      const rm = new THREE.MeshBasicMaterial({ color: '#d9c49a', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      const ring = new THREE.Mesh(g, rm)
      ring.rotation.x = -Math.PI / 2
      tilt.add(ring)
      this.jobs.set('ring', (c) => { this.texture(rm, c); rm.opacity = 1 })
    }

    const pts = Array.from({ length: 256 }, (_, k) => new THREE.Vector3(Math.cos((k / 256) * Math.PI * 2) * orbit, 0, Math.sin((k / 256) * Math.PI * 2) * orbit))
    b.line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, depthWrite: false }))
    this.scene.add(b.line)
    this.bodies.push(b)
  }

  private texture(mat: THREE.MeshBasicMaterial | THREE.MeshStandardMaterial, c: HTMLCanvasElement) {
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy())
    mat.map = t
    mat.color.set('#ffffff')
    mat.needsUpdate = true
  }

  /** Textures are generated in a worker so the page never freezes; without workers, one per idle slot. */
  private loadTextures() {
    const apply = (id: string, c: HTMLCanvasElement) => {
      if (this.disposed) return
      this.jobs.get(id)?.(c)
      this.jobs.delete(id)
      this.kick()
    }
    try {
      this.worker = new Worker(new URL('./solarTextures.worker.ts', import.meta.url), { type: 'module' })
      this.worker.onmessage = (e: MessageEvent<{ id: string; w: number; h: number; px: Uint8ClampedArray<ArrayBuffer> }>) => {
        const { id, w, h, px } = e.data
        const c = document.createElement('canvas')
        c.width = w
        c.height = h
        c.getContext('2d')!.putImageData(new ImageData(px, w, h), 0, 0)
        apply(id, c)
      }
      for (const id of this.jobs.keys()) this.worker.postMessage(id)
    } catch {
      const next = () => {
        const id = this.jobs.keys().next().value
        if (id === undefined || this.disposed) return
        apply(id, textures[id]() as HTMLCanvasElement)
        setTimeout(next, 30)
      }
      setTimeout(next, 60)
    }
  }

  // ---------- public API ----------
  setPlaying(v: boolean) { this.playing = v; this.kick() }
  setSpeed(v: number) { this.speed = v }
  setVisible(v: boolean) { this.visible = v; this.kick() }
  setOrbits(v: boolean) { for (const b of this.bodies) b.line!.visible = v; this.kick() }
  setLabels(v: boolean) { this.showLabels = v; this.kick() }
  resetTime() { this.days = 0; this.kick() }

  select(id: string | null) {
    this.selected = this.bodies.find((b) => b.id === id) ?? null
    if (this.selected) {
      this.overviewMode = false
      this.want.r = this.selected.r * (this.selected.id === 'saturn' ? 9 : 5.5) + 1.2
      this.want.phi = 1.3
      this.offset.copy(this.cam.target).sub(this.selected.pivot.position)
      // look from the day side, a little off the Sun's direction
      const p = this.selected.pivot.position
      let th = Math.atan2(-p.x, -p.z) + 0.65
      th += Math.round((this.want.theta - th) / (Math.PI * 2)) * Math.PI * 2
      this.want.theta = th
    } else this.overview()
    this.kick()
  }

  overview() {
    this.selected = null
    this.overviewMode = true
    this.want.target.set(0, 0, 0)
    this.want.phi = 1.08
    this.want.r = this.fitR()
    this.kick()
  }

  zoom(f: number) {
    const min = this.selected ? this.selected.r * 2.4 : 14
    this.want.r = THREE.MathUtils.clamp(this.want.r * f, min, 520)
    this.overviewMode = false
    this.kick()
  }

  dispose() {
    this.disposed = true
    this.worker?.terminate()
    cancelAnimationFrame(this.raf)
    this.ro.disconnect()
    const el = this.renderer.domElement
    el.removeEventListener('pointerdown', this.down)
    el.removeEventListener('pointermove', this.move)
    el.removeEventListener('pointerup', this.up)
    el.removeEventListener('pointercancel', this.cancel)
    el.removeEventListener('pointerleave', this.leave)
    el.removeEventListener('wheel', this.wheel)
    document.removeEventListener('visibilitychange', this.kick)
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose()
      for (const mat of ([] as THREE.Material[]).concat(m.material ?? [])) {
        ;(mat as THREE.MeshBasicMaterial).map?.dispose()
        mat.dispose()
      }
    })
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    el.remove()
    this.o.labelLayer.replaceChildren()
  }

  // ---------- interaction ----------
  private pick(x: number, y: number) {
    let best: string | null = null, bestD = Infinity
    const w = this.o.host.clientWidth, h = this.o.host.clientHeight
    for (const b of this.bodies) {
      b.pivot.getWorldPosition(this.v)
      const dist = this.v.distanceTo(this.camera.position)
      this.v.project(this.camera)
      if (this.v.z > 1) continue
      const sx = (this.v.x * 0.5 + 0.5) * w, sy = (-this.v.y * 0.5 + 0.5) * h
      const rpx = (b.r / dist) * (h / 2 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)))
      const d = Math.hypot(sx - x, sy - y)
      if (d < Math.max(rpx + 6, 18) && d < bestD) { best = b.id; bestD = d }
    }
    return best
  }

  private local(e: PointerEvent) {
    const r = this.renderer.domElement.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top] as const
  }

  private down = (e: PointerEvent) => {
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }
  }

  private move = (e: PointerEvent) => {
    if (this.drag && this.drag.id === e.pointerId) {
      const dx = e.clientX - this.drag.x, dy = e.clientY - this.drag.y
      if (!this.drag.moved && Math.hypot(dx, dy) > 5) {
        this.drag.moved = true
        this.renderer.domElement.setPointerCapture(e.pointerId)
      }
      if (this.drag.moved) {
        this.want.theta += dx * 0.006
        this.want.phi = THREE.MathUtils.clamp(this.want.phi - dy * 0.005, 0.12, 1.52)
        this.cam.theta = this.want.theta
        this.cam.phi = this.want.phi
        this.drag.x = e.clientX
        this.drag.y = e.clientY
        this.kick()
      }
      return
    }
    if (e.pointerType !== 'mouse') return
    const id = this.pick(...this.local(e))
    if (id !== this.hovered) {
      this.hovered = id
      this.renderer.domElement.style.cursor = id ? 'pointer' : 'grab'
      this.o.onHover(id)
      this.kick()
    }
  }

  private up = (e: PointerEvent) => {
    const d = this.drag
    this.drag = null
    if (!d || d.moved) return
    const id = this.pick(...this.local(e))
    this.o.onSelect(id ?? null)
  }

  private cancel = () => { this.drag = null }
  private leave = () => {
    if (this.hovered) { this.hovered = null; this.o.onHover(null); this.kick() }
  }

  // Plain wheel scrolls the page; pinch on a trackpad (ctrl + wheel) zooms.
  private wheel = (e: WheelEvent) => {
    if (!e.ctrlKey) return
    e.preventDefault()
    this.zoom(Math.exp(e.deltaY * 0.01))
  }

  // ---------- loop ----------
  private fitR() {
    const a = this.camera.aspect || 1.6
    const v = THREE.MathUtils.degToRad(this.camera.fov / 2)
    const hfov = Math.atan(Math.tan(v) * a)
    const extent = orbitR(30.07) + 4
    return Math.max(extent / Math.tan(hfov), (extent * Math.cos(1.08)) / Math.tan(v)) * 1.28
  }

  private resize() {
    const w = this.o.host.clientWidth, h = this.o.host.clientHeight
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    if (this.overviewMode && !this.selected) {
      this.want.r = this.fitR()
      if (!this.last) this.cam.r = this.want.r
    }
    this.kick()
  }

  kick = () => {
    if (this.raf || this.disposed || !this.visible || document.hidden) return
    this.last = this.last || performance.now()
    this.raf = requestAnimationFrame(this.frame)
  }

  private frame = (now: number) => {
    this.raf = 0
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    if (this.playing) this.days += dt * this.speed

    for (const b of this.bodies) {
      const ang = b.phase + (this.days / b.period) * Math.PI * 2
      b.pivot.position.set(Math.cos(ang) * b.orbit, 0, -Math.sin(ang) * b.orbit)
      // Real spin direction; speed is shown slower than real so it stays readable.
      const spin = Math.sign(b.dayHours) * Math.min(Math.abs((this.speed * 24) / b.dayHours) * 0.05, 0.9)
      if (this.playing) {
        b.mesh.rotation.y += spin * dt
        if (b.clouds) b.clouds.rotation.y += spin * dt * 1.15
      }
      if (b.moon) {
        const ma = (this.days / MOON.period) * Math.PI * 2
        b.moon.position.set(Math.cos(ma) * MOON.orbit, 0, -Math.sin(ma) * MOON.orbit)
        b.moon.rotation.y = ma
      }
      ;(b.line!.material as THREE.LineBasicMaterial).opacity = b === this.selected ? 0.5 : 0.13
    }
    if (this.playing) this.sunMesh.rotation.y += dt * 0.04

    // camera eases toward its goal; a selected planet is followed as it moves
    const k = this.o.reduced ? 1 : 1 - Math.exp(-dt * 3.2)
    const c = this.cam, w = this.want
    c.r += (w.r - c.r) * k
    c.theta += (w.theta - c.theta) * k
    c.phi += (w.phi - c.phi) * k
    if (this.selected) {
      this.offset.multiplyScalar(1 - k)
      this.selected.pivot.getWorldPosition(w.target)
      c.target.copy(w.target).add(this.offset)
    } else c.target.lerp(w.target, k)
    const moving = Math.abs(w.r - c.r) > 0.01 || c.target.distanceTo(w.target) > 0.005 || Math.abs(w.theta - c.theta) > 1e-4 || Math.abs(w.phi - c.phi) > 1e-4
    this.camera.position.set(
      c.target.x + c.r * Math.sin(c.phi) * Math.sin(c.theta),
      c.target.y + c.r * Math.cos(c.phi),
      c.target.z + c.r * Math.sin(c.phi) * Math.cos(c.theta),
    )
    this.camera.lookAt(c.target)

    this.renderer.render(this.scene, this.camera)
    this.placeLabels()

    if (this.playing || moving || this.drag?.moved) this.kick()
    else this.last = 0
  }

  private placeLabels() {
    const w = this.o.host.clientWidth, h = this.o.host.clientHeight
    const shown: [number, number][] = []
    const put = (el: HTMLDivElement, pos: THREE.Vector3, r: number, show: boolean, strong: boolean) => {
      this.v.copy(pos)
      this.v.y += r
      this.v.project(this.camera)
      const x = (this.v.x * 0.5 + 0.5) * w, y = (-this.v.y * 0.5 + 0.5) * h - 8
      // a weak label that would overlap one already placed is skipped
      const free = strong || !shown.some(([a, b]) => Math.abs(a - x) < 56 && Math.abs(b - y) < 16)
      const on = show && free && this.v.z < 1 && Math.abs(this.v.x) < 1.1 && Math.abs(this.v.y) < 1.1
      el.style.opacity = on ? (strong ? '1' : '0.62') : '0'
      if (on) {
        el.style.transform = `translate(-50%, -100%) translate(${x}px, ${y}px)`
        shown.push([x, y])
      }
      el.dataset.strong = strong ? '1' : ''
    }
    const p = new THREE.Vector3()
    const order = [...this.bodies].sort((a, b) => Number(b === this.selected || b.id === this.hovered) - Number(a === this.selected || a.id === this.hovered))
    for (const b of order) {
      b.pivot.getWorldPosition(p)
      const strong = b === this.selected || b.id === this.hovered
      put(b.label, p, b.r * (b.id === 'saturn' ? 1.3 : 1), (this.showLabels && !this.selected) || strong, strong)
    }
    put(this.sunLabel, p.set(0, 0, 0), SUN_R, this.showLabels && !this.selected, false)
  }
}
