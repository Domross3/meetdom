import {
  ACESFilmicToneMapping,
  BackSide,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from 'three'
import { STATIONS } from './route'
import { buildStations, disposeObject, STATION_DIST } from './stations'

/*
 * Coordinates: one unit = one CSS pixel. The page plane sits at z = 0, filling
 * the viewport exactly when the camera is at (0, 0, pageDist()) with FOV_PAGE.
 *
 * Entering: the page wraps itself into a ball around the clicked link (the link
 * stays put), then the camera dives through the link into the ball. The inside
 * of the ball is the world: a dome with the stations on a ring around you.
 */

const FOV_PAGE = 45
const DOME_R = 1000
const N = STATIONS.length
const SPACING = (Math.PI * 2) / N

const PALETTES = {
  about: { top: '#0f1022', horizon: '#3b2c48', bottom: '#09080d' },
  projects: { top: '#06182b', horizon: '#1c4a6e', bottom: '#040a12' },
  timeline: { top: '#071b19', horizon: '#20534b', bottom: '#040c0b' },
  disciplines: { top: '#140c26', horizon: '#41306e', bottom: '#090611' },
  letters: { top: '#1b130b', horizon: '#5c4229', bottom: '#0c0805' },
  song: { top: '#1e0a12', horizon: '#6a2236', bottom: '#0d0407' },
}

const ease = {
  inOutCubic: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  outCubic: (p) => 1 - Math.pow(1 - p, 3),
}
const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt))
const mod = (n, m) => ((n % m) + m) % m
const lerp = MathUtils.lerp

const PAPER_VS = /* glsl */ `
uniform float uK;     // curvature (1 / radius); 0 = flat page
uniform vec2 uL;      // the clicked link, in page coordinates
uniform float uBend;  // 0..1, fades in shading as the page curls
varying vec2 vUv;
varying float vShade;
void main() {
  vUv = uv;
  vec2 d2 = position.xy - uL;
  float d = length(d2);
  vec2 dir = d > 1e-3 ? d2 / d : vec2(0.0);
  vec3 p = vec3(position.xy, 0.0);
  vec3 n = vec3(0.0, 0.0, 1.0);
  if (uK > 0.0) {
    // geodesic wrap: distance from the link becomes arc length on the ball
    float th = d * uK;
    float s = sin(th / 2.0);
    p = vec3(uL + dir * (sin(th) / uK), -2.0 * s * s / uK);
    n = vec3(dir * sin(th), cos(th));
  }
  float lambert = clamp(dot(n, normalize(vec3(-0.35, 0.45, 1.0))), 0.0, 1.0);
  vShade = mix(1.0, 0.35 + 0.65 * lambert, uBend);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`

const PAPER_FS = /* glsl */ `
uniform sampler2D uMap;
varying vec2 vUv;
varying float vShade;
void main() {
  vec4 c = texture2D(uMap, vUv);
  gl_FragColor = vec4(c.rgb * vShade, 1.0);
  #include <colorspace_fragment>
}
`

const DOME_VS = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const DOME_FS = /* glsl */ `
uniform vec3 uTop;
uniform vec3 uHorizon;
uniform vec3 uBottom;
uniform vec3 uLine;
uniform float uTime;
varying vec3 vDir;
const float PI = 3.14159265;
float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 c = mix(uHorizon, uTop, smoothstep(0.0, 0.85, h));
  c = mix(c, uBottom, smoothstep(0.0, -0.85, h));

  // the inside of a globe: a graticule every 15 degrees, a brighter equator
  float lat = asin(clamp(d.y, -1.0, 1.0));
  float lon = atan(d.x, d.z);
  float gs = PI / 12.0;
  float la = abs(fract(lat / gs + 0.5) - 0.5) * gs;
  float lo = abs(fract(lon / gs + 0.5) - 0.5) * gs * cos(lat);
  float fw = fwidth(lat) * 1.4;
  float line = 1.0 - smoothstep(0.0, fw, min(la, lo));
  float eq = 1.0 - smoothstep(0.0, fw * 1.6, abs(lat));
  c += uLine * (line * 0.09 + eq * 0.14);

  // stars, mostly overhead
  vec3 g = d * 150.0;
  vec3 cell = floor(g);
  float s = hash(cell);
  float r = length(fract(g) - 0.5);
  float star = step(0.993, s) * smoothstep(0.32, 0.0, r) * (0.55 + 0.45 * sin(uTime * 1.3 + s * 90.0));
  c += vec3(star) * 0.85 * smoothstep(-0.25, 0.45, h);

  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}
`

export function createEngine({ container, content, reducedMotion, song, onStation, onHover, onPick, onFatal }) {
  let W = window.innerWidth
  let H = window.innerHeight
  const narrow = W / H < 0.8

  const canvas = document.createElement('canvas')
  canvas.className = 'sx-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  container.prepend(canvas)

  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
  renderer.setPixelRatio(pixelRatio)
  renderer.setSize(W, H)
  renderer.setClearColor('#07080c', 1)
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const aniso = renderer.capabilities.getMaxAnisotropy()

  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV_PAGE, W / H, 1, 40000)
  camera.rotation.order = 'YXZ'
  const pageDist = () => H / 2 / Math.tan(MathUtils.degToRad(FOV_PAGE / 2))
  const fovInside = () => {
    // keep at least ~62 degrees of horizontal view on tall phones
    const v = 2 * Math.atan(Math.tan(MathUtils.degToRad(31)) / (W / H))
    return MathUtils.clamp(Math.max(68, MathUtils.radToDeg(v)), 68, 100)
  }

  /* ── the world inside the ball ─────────────────────────────────────── */

  const world = new Group()
  world.visible = false
  scene.add(world)

  const firstPalette = PALETTES[STATIONS[0].id]
  const dome = new Mesh(
    new SphereGeometry(DOME_R * 0.995, 96, 64),
    new ShaderMaterial({
      uniforms: {
        uTop: { value: new Color(firstPalette.top) },
        uHorizon: { value: new Color(firstPalette.horizon) },
        uBottom: { value: new Color(firstPalette.bottom) },
        uLine: { value: new Color('#f3eadb') },
        uTime: { value: 0 },
      },
      vertexShader: DOME_VS,
      fragmentShader: DOME_FS,
      side: BackSide,
      depthWrite: false,
    })
  )
  dome.renderOrder = -1
  world.add(dome)
  const du = dome.material.uniforms
  const paletteTarget = { top: new Color(), horizon: new Color(), bottom: new Color() }
  const setPalette = (id, immediate) => {
    const p = PALETTES[id]
    paletteTarget.top.set(p.top)
    paletteTarget.horizon.set(p.horizon)
    paletteTarget.bottom.set(p.bottom)
    if (immediate) {
      du.uTop.value.copy(paletteTarget.top)
      du.uHorizon.value.copy(paletteTarget.horizon)
      du.uBottom.value.copy(paletteTarget.bottom)
    }
  }

  world.add(new HemisphereLight('#ffffff', '#2a2f3a', 1.1))
  const sun = new DirectionalLight('#fff4e6', 2.2)
  sun.position.set(300, 900, 500)
  world.add(sun, sun.target)

  const dustGeo = new BufferGeometry()
  const dustPos = new Float32Array(700 * 3)
  for (let i = 0; i < 700; i++) {
    const u = Math.random() * 2 - 1
    const a = Math.random() * Math.PI * 2
    const r = 200 + Math.random() * 700
    const s = Math.sqrt(1 - u * u)
    dustPos.set([Math.cos(a) * s * r, u * r, Math.sin(a) * s * r], i * 3)
  }
  dustGeo.setAttribute('position', new Float32BufferAttribute(dustPos, 3))
  const dust = new Points(
    dustGeo,
    new PointsMaterial({
      color: '#f3eadb',
      size: 2 * pixelRatio,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      toneMapped: false,
    })
  )
  world.add(dust)

  const stations = buildStations(
    STATIONS.map((s) => s.id),
    { content, aniso, narrow, song }
  )
  const stationY = narrow ? 110 : 40
  stations.forEach((st, i) => {
    const yaw = -i * SPACING
    st.group.position.set(-Math.sin(yaw) * STATION_DIST, stationY, -Math.cos(yaw) * STATION_DIST)
    st.group.lookAt(0, stationY, 0)
    world.add(st.group)
  })
  const setPresence = (st, v) => {
    st.presence = v
    st.group.visible = v > 0.001
    st.group.scale.setScalar(Math.max(v, 0.001))
  }

  /* ── the page, as paper ────────────────────────────────────────────── */

  let paper = null
  function makePaper(snapshot) {
    disposePaper()
    const tex = new CanvasTexture(snapshot)
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = aniso
    const long = 180
    const segX = W >= H ? long : Math.max(48, Math.round((long * W) / H))
    const segY = H > W ? long : Math.max(48, Math.round((long * H) / W))
    paper = new Mesh(
      new PlaneGeometry(W, H, segX, segY),
      new ShaderMaterial({
        uniforms: { uMap: { value: tex }, uK: { value: 0 }, uL: { value: new Vector2() }, uBend: { value: 0 } },
        vertexShader: PAPER_VS,
        fragmentShader: PAPER_FS,
      })
    )
    paper.frustumCulled = false // the vertex shader moves everything
    scene.add(paper)
    return paper.material.uniforms
  }
  function disposePaper() {
    if (!paper) return
    scene.remove(paper)
    paper.geometry.dispose()
    paper.material.uniforms.uMap.value.dispose()
    paper.material.dispose()
    paper = null
  }

  const toPage = (o) => new Vector2(o.x - W / 2, H / 2 - o.y)
  const ballRadius = (L) => {
    let max = 0
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) max = Math.max(max, Math.hypot((sx * W) / 2 - L.x, (sy * H) / 2 - L.y))
    return Math.max(max, 1) / Math.PI // the farthest corner meets the far pole
  }
  const anchor = (L, R) => {
    world.position.set(L.x, L.y, -R)
    world.scale.setScalar(R / DOME_R)
  }

  /* ── loop, tweens ───────────────────────────────────────────────────── */

  const tweens = new Set()
  const tween = (ms, easeFn, fn) =>
    new Promise((resolve) => {
      if (ms <= 0 || disposed || failed) {
        fn(1)
        resolve()
        return
      }
      tweens.add({ start: performance.now(), ms, ease: easeFn, fn, resolve })
    })
  const wait = (ms) => tween(ms, (p) => p, () => {})

  let phase = 'idle' // idle | entering | inside | leaving
  let disposed = false
  let failed = false
  let raf = 0
  let last = performance.now()
  let t = 0
  const motion = reducedMotion ? 0.15 : 1

  let i0 = 0
  let pos = 0
  let posTarget = 0
  let dragYaw = 0
  let dragPitch = 0
  let dragging = false
  let currentIndex = 0

  /*
   * A bug in here must never take the site down (main.jsx turns uncaught errors
   * into a full-page error screen). On any error: stop, finish pending
   * animations instantly, hide the canvas, and ask to leave.
   */
  function fail(err) {
    if (failed || disposed) return
    console.error('[sphere]', err)
    failed = true
    cancelAnimationFrame(raf)
    for (const tw of tweens) tw.resolve()
    tweens.clear()
    canvas.classList.remove('instant', 'on')
    onFatal?.()
  }
  const guard =
    (fn) =>
    (...args) => {
      try {
        fn(...args)
      } catch (err) {
        fail(err)
      }
    }

  function frame(now) {
    try {
      step(now)
      raf = requestAnimationFrame(frame)
    } catch (err) {
      fail(err)
    }
  }

  function step(now) {
    const raw = Math.max(0, (now - last) / 1000)
    const dt = Math.min(0.05, raw) // for animation steps
    const navDt = Math.min(0.5, raw) // camera easing converges in wall time, even at low frame rates
    last = now
    t += dt * motion

    for (const tw of tweens) {
      const p = Math.min(1, Math.max(0, (now - tw.start) / tw.ms))
      tw.fn(tw.ease(p))
      if (p >= 1) {
        tweens.delete(tw)
        tw.resolve()
      }
    }

    if (phase === 'inside') {
      pos = reducedMotion ? posTarget : damp(pos, posTarget, 5, navDt)
      if (!dragging) dragPitch = damp(dragPitch, 0, 3, navDt)
      camera.rotation.y = (i0 - pos) * SPACING + dragYaw
      camera.rotation.x = dragPitch
    }

    const k = 1 - Math.exp(-navDt * 2.5)
    du.uTop.value.lerp(paletteTarget.top, k)
    du.uHorizon.value.lerp(paletteTarget.horizon, k)
    du.uBottom.value.lerp(paletteTarget.bottom, k)
    du.uTime.value = t
    dust.rotation.y += dt * 0.012 * motion

    if (world.visible) for (let i = 0; i < N; i++) if (stations[i].group.visible) stations[i].update(t, dt * motion, i === currentIndex)
    renderer.render(scene, camera)
  }

  async function precompile() {
    const was = world.visible
    world.visible = true
    stations.forEach((st) => (st.group.visible = true))
    try {
      if (renderer.compileAsync) await renderer.compileAsync(scene, camera)
      else renderer.compile(scene, camera)
    } catch {
      /* compiling lazily on first draw is fine too */
    }
    world.traverse((o) => {
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
      for (const m of mats) if (m.map) renderer.initTexture(m.map)
    })
    world.visible = was
    stations.forEach((st) => (st.group.visible = st.presence > 0.001))
  }

  /* ── navigation ────────────────────────────────────────────────────── */

  function setCurrent(i) {
    if (i === currentIndex) return
    currentIndex = i
    clearHover()
    setPalette(STATIONS[i].id)
    onStation?.(i)
  }

  function settle() {
    pos -= dragYaw / SPACING
    dragYaw = 0
  }

  function go(delta) {
    if (phase !== 'inside' || !delta) return
    settle()
    posTarget = Math.round(posTarget) + delta
    setCurrent(mod(posTarget, N))
  }

  function goTo(i) {
    if (phase !== 'inside') return
    let d = i - mod(Math.round(posTarget), N)
    if (d > N / 2) d -= N
    if (d < -N / 2) d += N
    go(d)
  }

  function place(index, focus) {
    i0 = index
    pos = posTarget = index
    dragYaw = dragPitch = 0
    world.rotation.set(0, index * SPACING, 0)
    currentIndex = index
    setPalette(STATIONS[index].id, true)
    stations.find((s) => s.id === 'disciplines')?.focus?.(focus)
  }

  /* ── pointer: drag to look, click to open, wheel to step ─────────── */

  const raycaster = new Raycaster()
  const ndc = new Vector2()
  let hoverHit = null

  function pick(x, y) {
    ndc.set((x / W) * 2 - 1, -(y / H) * 2 + 1)
    raycaster.setFromCamera(ndc, camera)
    const st = stations[currentIndex]
    const hits = raycaster.intersectObjects(st.pickables, false)
    if (!hits.length) return null
    const h = hits[0]
    const info = st.infoFor ? st.infoFor(h) : h.object.userData.info
    return info ? { object: h.object, instanceId: h.instanceId, info } : null
  }

  function clearHover() {
    if (!hoverHit) return
    stations.forEach((s) => s.hover(null))
    hoverHit = null
    onHover?.(null)
    canvas.style.cursor = phase === 'inside' ? 'grab' : ''
  }

  function hoverAt(x, y) {
    const hit = pick(x, y)
    if (!hit) {
      clearHover()
      return
    }
    hoverHit = hit
    stations[currentIndex].hover(hit)
    onHover?.(hit.info, x, y)
    canvas.style.cursor = hit.info.action ? 'pointer' : 'grab'
  }

  let downX = 0
  let downY = 0
  let lastX = 0
  let lastT = 0
  let lastY = 0
  let vx = 0
  let moved = 0
  let pointerId = null

  const onDown = guard((e) => {
    if (phase !== 'inside') return
    dragging = true
    pointerId = e.pointerId
    canvas.setPointerCapture?.(e.pointerId)
    downX = lastX = e.clientX
    downY = lastY = e.clientY
    lastT = performance.now()
    vx = 0
    moved = 0
  })
  const onMove = guard((e) => {
    if (phase !== 'inside') return
    if (dragging && e.pointerId === pointerId) {
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      const now = performance.now()
      vx = dx / Math.max(1, now - lastT)
      lastX = e.clientX
      lastY = e.clientY
      lastT = now
      moved = Math.max(moved, Math.hypot(e.clientX - downX, e.clientY - downY))
      if (moved > 6) {
        const hfov = 2 * Math.atan(Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.aspect)
        const k = hfov / W
        dragYaw += dx * k
        dragPitch = MathUtils.clamp(dragPitch + dy * k, -1.1, 1.1)
        clearHover()
        canvas.style.cursor = 'grabbing'
      }
    } else if (!dragging) {
      hoverAt(e.clientX, e.clientY)
    }
  })
  const onUp = guard((e) => {
    if (!dragging || e.pointerId !== pointerId) return
    dragging = false
    canvas.releasePointerCapture?.(e.pointerId)
    canvas.style.cursor = 'grab'
    if (moved <= 6) {
      const hit = pick(e.clientX, e.clientY)
      if (hit?.info?.action) onPick?.(hit.info)
      return
    }
    // snap to the nearest station; a quick flick always moves one
    const flick = Math.abs(vx) > 0.6 && performance.now() - lastT < 120
    settle()
    let target = Math.round(pos)
    if (flick && target === Math.round(posTarget)) target += vx > 0 ? -1 : 1
    posTarget = target
    setCurrent(mod(posTarget, N))
  })
  const onCancel = () => {
    if (!dragging) return
    dragging = false
    settle()
    posTarget = Math.round(pos)
    setCurrent(mod(posTarget, N))
  }
  const onLeave = () => {
    if (!dragging) clearHover()
  }

  let wheelAcc = 0
  let wheelLock = 0
  const onWheel = guard((e) => {
    if (e.target.closest?.('.sx-panel')) return
    e.preventDefault()
    if (phase !== 'inside') return
    const now = performance.now()
    if (now < wheelLock) {
      wheelAcc = 0
      return
    }
    wheelAcc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    if (Math.abs(wheelAcc) > 50) {
      go(Math.sign(wheelAcc))
      wheelAcc = 0
      wheelLock = now + 650
    }
  })

  const onResize = () => {
    W = window.innerWidth
    H = window.innerHeight
    renderer.setSize(W, H)
    camera.aspect = W / H
    if (phase === 'inside') camera.fov = fovInside()
    camera.updateProjectionMatrix()
  }

  const onLost = (e) => {
    e.preventDefault()
    if (!disposed) onFatal?.()
  }

  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onCancel)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('webglcontextlost', onLost)
  container.addEventListener('wheel', onWheel, { passive: false })
  window.addEventListener('resize', onResize)
  raf = requestAnimationFrame(frame)

  /* ── the two ways in, and the way out ──────────────────────────────── */

  let entered = Promise.resolve()

  // camera path from the page view, through the link, to the ball's centre
  const dive = (L, R, p) => {
    const D0 = pageDist()
    const q = 1 - p
    const z = q * q * D0 + 2 * q * p * D0 * 0.3 + p * p * -R
    const xy = 2 * q * p + p * p // the lateral part eases onto the link
    camera.position.set(L.x * xy, L.y * xy, z)
  }

  function enterWrap({ snapshot, origin, index, focus }) {
    entered = (async () => {
      phase = 'entering'
      place(index, focus)
      stations.forEach((st, i) => setPresence(st, i === index ? 1 : 0))
      const u = makePaper(snapshot)
      const L = toPage(origin)
      const R = ballRadius(L)
      u.uL.value.copy(L)
      anchor(L, R)
      camera.fov = FOV_PAGE
      camera.aspect = W / H
      camera.updateProjectionMatrix()
      camera.position.set(0, 0, pageDist())
      camera.rotation.set(0, 0, 0)
      await precompile()
      if (disposed) return
      renderer.render(scene, camera)
      canvas.classList.add('instant', 'on') // pixel-identical to the page underneath

      await wait(140)
      // 1. the page wraps itself around the link...
      const wrapped = tween(1150, ease.inOutCubic, (p) => {
        u.uK.value = p / R
        u.uBend.value = p
      }).then(() => {
        world.visible = true // only once the ball is closed
      })
      // 2. ...and before it has quite finished, we are pulled through the link
      await wait(750)
      const fov1 = fovInside()
      await tween(1600, ease.inOutCubic, (p) => {
        dive(L, R, p)
        camera.fov = lerp(FOV_PAGE, fov1, p)
        camera.updateProjectionMatrix()
      })
      await wrapped
      disposePaper()
      phase = 'inside'
      canvas.style.cursor = 'grab'
      // 3. the rest of the world arrives
      tween(900, ease.outCubic, (p) => stations.forEach((st, i) => i !== index && setPresence(st, p)))
    })()
    return entered
  }

  function enterDirect({ index, focus }) {
    entered = (async () => {
      phase = 'entering'
      place(index, focus)
      stations.forEach((st) => setPresence(st, 1))
      anchor(new Vector2(0, 0), DOME_R / 2)
      camera.position.copy(world.position)
      camera.rotation.set(0, 0, 0)
      camera.fov = fovInside()
      camera.aspect = W / H
      camera.updateProjectionMatrix()
      world.visible = true
      await precompile()
      if (disposed) return
      renderer.render(scene, camera)
      canvas.classList.add('on') // CSS crossfade
      await wait(reducedMotion ? 0 : 500)
      phase = 'inside'
      canvas.style.cursor = 'grab'
    })()
    return entered
  }

  async function leave({ snapshot, origin }) {
    if (failed) return
    await entered
    if (disposed || failed) return
    phase = 'leaving'
    dragging = false
    clearHover()
    canvas.style.cursor = ''

    if (!snapshot || reducedMotion) {
      canvas.classList.remove('instant')
      canvas.classList.remove('on')
      await wait(520)
      return
    }

    // settle the view square-on to the current station
    const eff = pos - dragYaw / SPACING
    const yawFrom = (i0 - eff) * SPACING
    const yawTo = (i0 - Math.round(eff)) * SPACING
    const pitchFrom = dragPitch
    await tween(450, ease.inOutCubic, (p) => {
      camera.rotation.y = lerp(yawFrom, yawTo, p)
      camera.rotation.x = lerp(pitchFrom, 0, p)
    })
    if (disposed) return

    // re-anchor the ball around the link we are returning to; the view does not change
    world.rotation.y -= camera.rotation.y
    camera.rotation.set(0, 0, 0)
    const L = toPage(origin)
    const R = ballRadius(L)
    anchor(L, R)
    const u = makePaper(snapshot)
    u.uL.value.copy(L)
    u.uK.value = 1 / R
    u.uBend.value = 1
    camera.position.copy(world.position)

    tween(350, ease.outCubic, (p) => stations.forEach((st, i) => i !== currentIndex && setPresence(st, 1 - p)))
    const fov1 = camera.fov
    await tween(1450, ease.inOutCubic, (p) => {
      dive(L, R, 1 - p)
      camera.fov = lerp(fov1, FOV_PAGE, p)
      camera.updateProjectionMatrix()
    })
    world.visible = false
    // the paper lets go and lies flat again
    await tween(1000, ease.inOutCubic, (p) => {
      u.uK.value = (1 - p) / R
      u.uBend.value = 1 - p
    })
    renderer.render(scene, camera)
  }

  function setSong(s, i) {
    stations.find((x) => x.id === 'song')?.setSong?.(s, i)
  }

  function dispose() {
    disposed = true
    cancelAnimationFrame(raf)
    tweens.clear()
    canvas.removeEventListener('pointerdown', onDown)
    canvas.removeEventListener('pointermove', onMove)
    canvas.removeEventListener('pointerup', onUp)
    canvas.removeEventListener('pointercancel', onCancel)
    canvas.removeEventListener('pointerleave', onLeave)
    canvas.removeEventListener('webglcontextlost', onLost)
    container.removeEventListener('wheel', onWheel)
    window.removeEventListener('resize', onResize)
    disposePaper()
    disposeObject(world)
    renderer.dispose()
    renderer.forceContextLoss?.()
    canvas.remove()
  }

  return { pixelRatio, enterWrap, enterDirect, leave, go, goTo, setSong, dispose }
}
