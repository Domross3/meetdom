import {
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TorusGeometry,
} from 'three'
import { formatDate, statusLabel } from './content'

/*
 * The six stations inside the sphere. Each builder returns:
 *   { group, pickables, update(t, dt, active), hover(hit|null), infoFor?(hit), focus?(slug), setSong?(song, i) }
 * Units: the dome has radius 1000 and each station sits STATION_DIST from the centre,
 * with its group's +z facing the camera.
 */

export const STATION_DIST = 420

const SERIF = 'Newsreader, Georgia, serif'
const SANS = 'Inter, system-ui, -apple-system, sans-serif'
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace'
const TIMES = '"Times New Roman", Times, serif'
const PARCHMENT = '#f3eadb'

const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt))

function canvasTexture(w, h, draw, aniso) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = aniso
  return tex
}

function redraw(tex, draw) {
  const canvas = tex.image
  draw(canvas.getContext('2d'), canvas.width, canvas.height)
  tex.needsUpdate = true
}

function wrapLines(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/).filter(Boolean)
  const lines = []
  let line = ''
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (line && ctx.measureText(next).width > maxW) {
      lines.push(line)
      line = w
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

function clampLines(ctx, lines, max, maxW) {
  if (lines.length <= max) return lines
  const out = lines.slice(0, max)
  let last = out[max - 1]
  while (last && ctx.measureText(`${last}…`).width > maxW) last = last.replace(/\s*\S+$/, '')
  out[max - 1] = `${last}…`
  return out
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r)
  else ctx.rect(x, y, w, h)
}

function makeLabel(text, aniso, { size = 30, weight = 500, color = PARCHMENT, font = SANS } = {}) {
  const probe = document.createElement('canvas').getContext('2d')
  probe.font = `${weight} ${size}px ${font}`
  const w = Math.ceil(probe.measureText(text).width + size)
  const h = Math.ceil(size * 1.6)
  const tex = canvasTexture(
    w,
    h,
    (ctx) => {
      ctx.font = `${weight} ${size}px ${font}`
      ctx.fillStyle = color
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, w / 2, h / 2)
    },
    aniso
  )
  const sprite = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }))
  sprite.scale.set(w * 0.5, h * 0.5, 1)
  return sprite
}

function softShadow(aniso) {
  return canvasTexture(
    256,
    256,
    (ctx) => {
      const g = ctx.createRadialGradient(128, 128, 30, 128, 128, 128)
      g.addColorStop(0, 'rgba(0,0,0,0.75)')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 256, 256)
    },
    aniso
  )
}

/* ── About: a polaroid, orbited by two thin rings ───────────────────────── */

function buildAbout({ aniso }) {
  const group = new Group()
  const holder = new Group()
  group.add(holder)

  let photo = null
  const draw = (ctx, w, h) => {
    ctx.fillStyle = '#f7f4ee'
    ctx.fillRect(0, 0, w, h)
    const px = 40
    const pw = w - 80
    if (photo) {
      const s = Math.max(pw / photo.width, pw / photo.height)
      const sw = pw / s
      const sh = pw / s
      ctx.drawImage(photo, (photo.width - sw) / 2, 0, sw, sh, px, px, pw, pw)
    } else {
      ctx.fillStyle = '#d8d2c6'
      ctx.fillRect(px, px, pw, pw)
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.08)'
    ctx.lineWidth = 2
    ctx.strokeRect(px, px, pw, pw)
    ctx.fillStyle = '#222222'
    ctx.font = `italic 400 58px ${SERIF}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.fillText('Dom Ross', w / 2, h - 70)
  }
  const tex = canvasTexture(640, 780, draw, aniso)
  const img = new Image()
  img.onload = () => {
    photo = img
    redraw(tex, draw)
  }
  img.src = '/headshot.jpg'

  const card = new Mesh(new PlaneGeometry(220, 268), new MeshBasicMaterial({ map: tex, toneMapped: false }))
  card.userData.info = { title: 'Dom Ross', sub: 'Computer Science & Cognitive Science, University of Michigan' }
  holder.add(card)

  const shadow = new Mesh(
    new PlaneGeometry(300, 350),
    new MeshBasicMaterial({ map: softShadow(aniso), transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false })
  )
  shadow.position.set(16, -20, -30)
  holder.add(shadow)

  const ringMat = (opacity) => new MeshBasicMaterial({ color: PARCHMENT, transparent: true, opacity, toneMapped: false })
  const ringA = new Mesh(new TorusGeometry(215, 0.9, 6, 220), ringMat(0.35))
  ringA.rotation.set(1.25, 0.2, 0)
  const ringB = new Mesh(new TorusGeometry(170, 0.7, 6, 200), ringMat(0.22))
  ringB.rotation.set(-1.0, -0.5, 0)
  group.add(ringA, ringB)

  let lift = 0
  let hovered = false
  return {
    group,
    pickables: [card],
    hover(hit) {
      hovered = !!hit
    },
    update(t, dt) {
      lift = damp(lift, hovered ? 1 : 0, 8, dt)
      holder.rotation.y = Math.sin(t * 0.35) * 0.18
      holder.rotation.z = -0.035 + Math.sin(t * 0.5) * 0.015
      holder.position.y = Math.sin(t * 0.7) * 5
      holder.position.z = lift * 18
      ringA.rotation.z += dt * 0.12
      ringB.rotation.z -= dt * 0.08
    },
  }
}

/* ── Projects: cards on a gentle arc ───────────────────────────────────── */

function drawProjectCard(ctx, p, W, H) {
  ctx.clearRect(0, 0, W, H)
  roundRect(ctx, 0, 0, W, H, 28)
  ctx.fillStyle = '#f3eee4'
  ctx.fill()

  const status = statusLabel(p.status)
  ctx.font = `500 22px ${SANS}`
  const sw = ctx.measureText(status).width
  const chip = p.status === 'paused' ? '#8f8471' : p.status === 'completed' ? '#2f7d4f' : '#c2410c'
  roundRect(ctx, 44, 40, sw + 36, 40, 20)
  ctx.fillStyle = chip
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.textBaseline = 'middle'
  ctx.fillText(status, 62, 61)
  if (p.pinned) {
    ctx.fillStyle = '#6b6f78'
    ctx.fillText('★ Pinned', 44 + sw + 56, 61)
  }

  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#16181d'
  let size = 64
  ctx.font = `500 ${size}px ${SERIF}`
  while (size > 36 && ctx.measureText(p.title).width > W - 88) {
    size -= 4
    ctx.font = `500 ${size}px ${SERIF}`
  }
  ctx.fillText(p.title, 44, 168)

  ctx.font = `400 26px ${SANS}`
  ctx.fillStyle = '#3b3f47'
  clampLines(ctx, wrapLines(ctx, p.tagline, W - 88), 3, W - 88).forEach((l, i) => ctx.fillText(l, 44, 220 + i * 36))

  ctx.font = `400 19px ${MONO}`
  ctx.fillStyle = '#7a7e87'
  const tags = [...(p.tags || [])].slice(0, 4)
  while (tags.length > 1 && ctx.measureText(tags.join('  ·  ')).width > W - 88) tags.pop()
  ctx.fillText(tags.join('  ·  '), 44, H - 44)
}

function buildProjects({ content, aniso, narrow }) {
  const group = new Group()
  const list = content.projects.slice(0, 6)
  const cols = narrow ? 2 : 3
  const rows = Math.ceil(list.length / cols)
  const CW = 192
  const CH = 120
  const shadowTex = softShadow(aniso)

  const cards = list.map((p, i) => {
    const row = Math.floor(i / cols)
    const inRow = Math.min(cols, list.length - row * cols)
    const col = i - row * cols
    const x = (col - (inRow - 1) / 2) * (CW + 20)
    const y = ((rows - 1) / 2 - row) * (CH + 18)
    const z = -Math.abs(x) * 0.22

    const holder = new Group()
    holder.position.set(x, y, z)
    holder.rotation.y = Math.atan2(-x, STATION_DIST - z)
    group.add(holder)

    const tex = canvasTexture(768, 480, (ctx, w, h) => drawProjectCard(ctx, p, w, h), aniso)
    const mesh = new Mesh(
      new PlaneGeometry(CW, CH),
      new MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.5, toneMapped: false })
    )
    mesh.userData.info = { title: p.title, sub: p.tagline, action: { type: 'route', path: `/projects/${p.id}` } }
    holder.add(mesh)

    const shadow = new Mesh(
      new PlaneGeometry(CW * 1.25, CH * 1.35),
      new MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false })
    )
    shadow.position.set(8, -10, -14)
    holder.add(shadow)

    return { mesh, holder, baseY: y, lift: 0, phase: i * 1.3 }
  })

  let hovered = null
  return {
    group,
    pickables: cards.map((c) => c.mesh),
    hover(hit) {
      hovered = hit ? hit.object : null
    },
    update(t, dt) {
      for (const c of cards) {
        c.lift = damp(c.lift, c.mesh === hovered ? 1 : 0, 10, dt)
        c.mesh.position.z = c.lift * 24
        c.mesh.scale.setScalar(1 + c.lift * 0.06)
        c.holder.position.y = c.baseY + Math.sin(t * 0.8 + c.phase) * 3
      }
    },
  }
}

/* ── Timeline: every course as a block on a rising helix ─────────────────── */

function buildTimeline({ content, aniso }) {
  const group = new Group()
  const helix = new Group()
  helix.rotation.x = 0.14
  group.add(helix)

  const items = content.timeline
  const n = items.length
  const colorOf = (key) => content.disciplines.find((d) => d.key === key)?.barColor || '#9aa0aa'
  const R = 108
  const HGT = 250
  const PER_TURN = 9

  const mesh = new InstancedMesh(
    new BoxGeometry(30, 13, 13),
    new MeshStandardMaterial({ roughness: 0.42, metalness: 0.05 }),
    n
  )
  const dummy = new Object3D()
  const base = items.map((c, j) => {
    const a = (j / PER_TURN) * Math.PI * 2
    const y = -HGT / 2 + (n > 1 ? (j * HGT) / (n - 1) : 0)
    const b = { x: Math.cos(a) * R, y, z: Math.sin(a) * R, ry: -a - Math.PI / 2 }
    mesh.setColorAt(j, new Color(colorOf(c.disciplines[0])))
    return b
  })
  const place = (j, s) => {
    const b = base[j]
    dummy.position.set(b.x, b.y, b.z)
    dummy.rotation.set(0, b.ry, 0)
    dummy.scale.setScalar(s)
    dummy.updateMatrix()
    mesh.setMatrixAt(j, dummy.matrix)
  }
  base.forEach((_, j) => place(j, 1))
  mesh.instanceMatrix.needsUpdate = true
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  mesh.computeBoundingSphere()
  helix.add(mesh)

  const spine = new Mesh(
    new CylinderGeometry(1.2, 1.2, HGT + 60, 8),
    new MeshBasicMaterial({ color: PARCHMENT, transparent: true, opacity: 0.35, toneMapped: false })
  )
  helix.add(spine)

  if (content.semesters.length) {
    const first = makeLabel(content.semesters[0].label, aniso, { size: 26 })
    first.position.set(0, -HGT / 2 - 40, 0)
    const last = makeLabel(content.semesters[content.semesters.length - 1].label, aniso, { size: 26 })
    last.position.set(0, HGT / 2 + 40, 0)
    group.add(first, last)
  }

  let hoverId = -1
  let hoverScale = 1
  return {
    group,
    pickables: [mesh],
    infoFor(hit) {
      const c = items[hit.instanceId]
      if (!c) return null
      return {
        title: `${c.code} · ${c.name}`,
        sub: `${c.semesterLabel}${c.transferCredit ? ' · transfer credit' : ''}`,
        action: { type: 'route', path: '/timeline' },
      }
    },
    hover(hit) {
      const id = hit?.instanceId ?? -1
      if (id === hoverId) return
      if (hoverId >= 0) place(hoverId, 1)
      hoverId = id
      hoverScale = 1
      mesh.instanceMatrix.needsUpdate = true
    },
    update(t, dt) {
      helix.rotation.y = t * 0.12
      if (hoverId >= 0) {
        hoverScale = damp(hoverScale, 1.7, 12, dt)
        place(hoverId, hoverScale)
        mesh.instanceMatrix.needsUpdate = true
      }
    },
  }
}

/* ── Disciplines: glassy orbs on a tilted orbit, sized by course count ───── */

function buildDisciplines({ content, aniso }) {
  const group = new Group()
  const ring = new Group()
  ring.rotation.x = 0.55
  group.add(ring)
  const spin = new Group()
  ring.add(spin)

  const ORBIT = 150
  const orbit = new Mesh(
    new TorusGeometry(ORBIT, 0.7, 6, 220),
    new MeshBasicMaterial({ color: PARCHMENT, transparent: true, opacity: 0.3, toneMapped: false })
  )
  orbit.rotation.x = Math.PI / 2
  ring.add(orbit)

  const sphere = new SphereGeometry(1, 48, 32)
  const haloTex = canvasTexture(
    256,
    256,
    (ctx) => {
      ctx.strokeStyle = PARCHMENT
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.arc(128, 128, 110, 0, Math.PI * 2)
      ctx.stroke()
    },
    aniso
  )
  const halo = new Sprite(new SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, toneMapped: false }))
  halo.visible = false

  const list = content.disciplines
  const orbs = list.map((d, i) => {
    const a = (i / list.length) * Math.PI * 2
    const holder = new Group()
    holder.position.set(Math.cos(a) * ORBIT, 0, Math.sin(a) * ORBIT)
    spin.add(holder)
    const r = 13 + 4.5 * Math.sqrt(d.count)
    const orb = new Mesh(
      sphere,
      new MeshPhysicalMaterial({
        color: d.barColor,
        roughness: 0.22,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        emissive: d.barColor,
        emissiveIntensity: 0.22,
      })
    )
    orb.scale.setScalar(r)
    orb.userData.info = { title: d.label, sub: d.description, action: { type: 'route', path: `/discipline/${d.slug}` } }
    holder.add(orb)
    const label = makeLabel(d.label, aniso, { size: 26 })
    label.position.y = -r - 18
    holder.add(label)
    return { d, a, holder, orb, label, r, s: 1 }
  })

  let focused = null
  let hovered = null
  return {
    group,
    pickables: orbs.map((o) => o.orb),
    focus(slug) {
      focused = orbs.find((o) => o.d.slug === slug) || null
      halo.removeFromParent()
      halo.visible = !!focused
      if (focused) {
        focused.holder.add(halo)
        const s = focused.r * 3.4
        halo.scale.set(s, s, 1)
        // put the focused orb at the front of the orbit
        const target = focused.a - Math.PI / 2
        const cur = spin.rotation.y
        spin.rotation.y = cur + Math.atan2(Math.sin(target - cur), Math.cos(target - cur))
      }
    },
    hover(hit) {
      hovered = hit ? hit.object : null
    },
    update(t, dt) {
      if (!focused && !hovered) spin.rotation.y += dt * 0.09
      for (const o of orbs) {
        const target = o === focused ? 1.3 : o.orb === hovered ? 1.12 : 1
        o.s = damp(o.s, target, 8, dt)
        o.orb.scale.setScalar(o.r * o.s)
        o.label.position.y = -o.r * o.s - 18
        o.orb.rotation.y = t * 0.3
      }
      if (focused) halo.material.opacity = 0.55 + Math.sin(t * 2.2) * 0.25
    },
  }
}

/* ── Letters: written pages, with blank sheets drifting behind ─────────── */

function drawLetter(ctx, post, W, H) {
  ctx.fillStyle = '#fbf8f1'
  ctx.fillRect(0, 0, W, H)

  ctx.fillStyle = '#6b6255'
  ctx.font = `400 26px ${TIMES}`
  ctx.textAlign = 'right'
  ctx.fillText(formatDate(post.date), W - 60, 90)
  ctx.textAlign = 'left'

  ctx.fillStyle = '#1b1712'
  ctx.font = `700 50px ${TIMES}`
  const title = clampLines(ctx, wrapLines(ctx, post.title, W - 120), 3, W - 120)
  title.forEach((l, i) => ctx.fillText(l, 60, 175 + i * 58))

  const top = 175 + title.length * 58 + 40
  ctx.strokeStyle = '#e8e0d0'
  ctx.lineWidth = 2
  for (let y = top; y < H - 70; y += 44) {
    ctx.beginPath()
    ctx.moveTo(60, y)
    ctx.lineTo(W - 60, y)
    ctx.stroke()
  }

  const firstPara = post.content?.find((b) => b.type === 'paragraph')?.text
  const text = post.subtitle || post.preview || firstPara || ''
  ctx.fillStyle = '#4a4238'
  ctx.font = `italic 400 29px ${TIMES}`
  const maxLines = Math.floor((H - 70 - top) / 44)
  clampLines(ctx, wrapLines(ctx, text, W - 120), Math.max(1, maxLines), W - 120).forEach((l, i) =>
    ctx.fillText(l, 60, top + i * 44 - 10)
  )
}

function buildLetters({ content, aniso }) {
  const group = new Group()
  const list = content.letters.slice(0, 3)
  const SW = 196
  const SH = 272

  const sheets = list.map((post, i) => {
    const x = (i - (list.length - 1) / 2) * (SW + 22)
    const holder = new Group()
    holder.position.set(x, 0, -Math.abs(x) * 0.2)
    holder.rotation.set(0, Math.atan2(-x, STATION_DIST), (i - (list.length - 1) / 2) * -0.05)
    group.add(holder)

    const geo = new PlaneGeometry(SW, SH, 16, 1)
    const p = geo.attributes.position
    for (let k = 0; k < p.count; k++) p.setZ(k, -10 * Math.sin(Math.PI * (p.getX(k) / SW + 0.5)))
    geo.computeVertexNormals()
    const tex = canvasTexture(720, 1000, (ctx, w, h) => drawLetter(ctx, post, w, h), aniso)
    const mesh = new Mesh(geo, new MeshBasicMaterial({ map: tex, side: DoubleSide, toneMapped: false }))
    mesh.userData.info = {
      title: post.title,
      sub: formatDate(post.date),
      action: { type: 'route', path: `/blog/${post.id}` },
    }
    holder.add(mesh)
    return { mesh, holder, lift: 0, phase: i * 1.7 }
  })

  const blanks = []
  const blankMat = new MeshBasicMaterial({
    color: '#efe7d8',
    transparent: true,
    opacity: 0.2,
    side: DoubleSide,
    depthWrite: false,
    toneMapped: false,
  })
  const blankGeo = new PlaneGeometry(84, 117)
  for (let k = 0; k < 9; k++) {
    const m = new Mesh(blankGeo, blankMat)
    m.position.set((Math.random() - 0.5) * 640, (Math.random() - 0.5) * 420, -80 - Math.random() * 220)
    m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3)
    m.userData.v = { r: (Math.random() - 0.5) * 0.4, up: 6 + Math.random() * 10 }
    group.add(m)
    blanks.push(m)
  }

  let hovered = null
  return {
    group,
    pickables: sheets.map((s) => s.mesh),
    hover(hit) {
      hovered = hit ? hit.object : null
    },
    update(t, dt) {
      for (const s of sheets) {
        s.lift = damp(s.lift, s.mesh === hovered ? 1 : 0, 10, dt)
        s.mesh.position.z = s.lift * 26
        s.mesh.position.y = Math.sin(t * 0.6 + s.phase) * 4
        s.mesh.rotation.x = Math.sin(t * 0.5 + s.phase) * 0.05
      }
      for (const b of blanks) {
        const v = b.userData.v
        b.rotation.x += v.r * dt
        b.rotation.y += v.r * 0.7 * dt
        b.position.y += v.up * dt
        if (b.position.y > 240) b.position.y = -240
      }
    },
  }
}

/* ── Song: a record that spins ────────────────────────────────────────── */

const LABEL_COLORS = ['#d94f30', '#e0b43c', '#3f7fbf', '#7b4fa6', '#2f8f6f', '#c2416b']

function drawRecord(ctx, song, idx, W) {
  const c = W / 2
  ctx.clearRect(0, 0, W, W)
  ctx.fillStyle = '#0c0c0d'
  ctx.beginPath()
  ctx.arc(c, c, c, 0, Math.PI * 2)
  ctx.fill()
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let r = c - 14; r > 185; r -= 3) {
    ctx.strokeStyle = `rgba(255,255,255,${0.025 + rand() * 0.04})`
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(c, c, r, 0, Math.PI * 2)
    ctx.stroke()
  }
  for (const r of [430, 360, 290]) {
    ctx.strokeStyle = 'rgba(0,0,0,0.9)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(c, c, r, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.fillStyle = LABEL_COLORS[idx % LABEL_COLORS.length]
  ctx.beginPath()
  ctx.arc(c, c, 172, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.font = `600 36px ${SANS}`
  const title = clampLines(ctx, wrapLines(ctx, song.title, 250), 2, 250)
  title.forEach((l, i) => ctx.fillText(l, c, c - 52 + i * 42))
  ctx.font = `400 26px ${SANS}`
  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  ctx.fillText(clampLines(ctx, wrapLines(ctx, song.artist, 250), 1, 250)[0] || '', c, c + 84)
  ctx.fillStyle = '#0c0c0d'
  ctx.beginPath()
  ctx.arc(c, c, 10, 0, Math.PI * 2)
  ctx.fill()
}

function buildSong({ aniso, song }) {
  const group = new Group()
  const deck = new Group()
  deck.rotation.x = 1.02 // the platter leans back toward the viewer
  group.add(deck)

  const tex = canvasTexture(1024, 1024, (ctx, w) => drawRecord(ctx, song.song, song.index, w), aniso)
  const edge = new MeshStandardMaterial({ color: '#111111', roughness: 0.5 })
  const face = new MeshStandardMaterial({ map: tex, roughness: 0.32, metalness: 0.25 })
  const disc = new Mesh(new CylinderGeometry(125, 125, 3.5, 128, 1), [edge, face, edge])
  disc.userData.info = null
  deck.add(disc)

  const metal = new MeshStandardMaterial({ color: '#c9cbd0', metalness: 0.4, roughness: 0.35 })
  const pivot = new Mesh(new CylinderGeometry(12, 14, 14, 32), metal)
  pivot.position.set(150, 6, -120)
  const arm = new Mesh(new CylinderGeometry(2.4, 2.4, 170, 12), metal)
  arm.rotation.set(0, 0, Math.PI / 2)
  const armHolder = new Group()
  armHolder.position.set(150, 14, -120)
  armHolder.rotation.y = -2.2
  arm.position.x = 85
  armHolder.add(arm)
  const head = new Mesh(new BoxGeometry(22, 6, 14), metal)
  head.position.set(172, -2, 0)
  armHolder.add(head)
  deck.add(pivot, armHolder)

  const setInfo = (s) => {
    disc.userData.info = { title: s.title, sub: `${s.artist} · play on Spotify`, action: { type: 'url', href: s.url } }
  }
  setInfo(song.song)

  let hovered = false
  let speed = 1.1
  return {
    group,
    pickables: [disc],
    hover(hit) {
      hovered = !!hit
    },
    setSong(s, i) {
      redraw(tex, (ctx, w) => drawRecord(ctx, s, i, w))
      setInfo(s)
      speed = 6 // a quick spin on change
    },
    update(t, dt) {
      speed = damp(speed, hovered ? 0.4 : 1.1, 2, dt)
      disc.rotation.y -= speed * dt
      group.rotation.z = Math.sin(t * 0.4) * 0.03
    },
  }
}

/* ── Assembly ───────────────────────────────────────────────────────── */

const BUILDERS = {
  about: buildAbout,
  projects: buildProjects,
  timeline: buildTimeline,
  disciplines: buildDisciplines,
  letters: buildLetters,
  song: buildSong,
}

export function buildStations(ids, opts) {
  return ids.map((id) => {
    const st = BUILDERS[id](opts)
    st.id = id
    st.presence = 1
    return st
  })
}

export function disposeObject(root) {
  root.traverse((o) => {
    o.geometry?.dispose?.()
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
    for (const m of mats) {
      m.map?.dispose?.()
      m.dispose?.()
    }
  })
}
