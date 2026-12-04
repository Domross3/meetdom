/*
 * Tiny, three.js-free module shared by the plain front page and the sphere.
 * The URL hash is the source of truth for "inside the sphere":
 *   /#projects            → projects station
 *   /#disciplines/cogsci  → disciplines station, CogSci in focus
 */

export const STATIONS = [
  { id: 'about', label: 'About', fallback: '/classic' },
  { id: 'projects', label: 'Projects', fallback: '/projects' },
  { id: 'timeline', label: 'Course timeline', fallback: '/timeline' },
  { id: 'disciplines', label: 'Disciplines', fallback: '/classic#disciplines' },
  { id: 'letters', label: 'Letters', fallback: '/blog' },
  { id: 'song', label: 'A song', fallback: '/classic' },
]

export function stationIndex(id) {
  const i = STATIONS.findIndex((s) => s.id === id)
  return i < 0 ? 0 : i
}

export function parseHash(hash) {
  const raw = decodeURIComponent((hash || '').replace(/^#/, ''))
  if (!raw) return null
  const [station, focus] = raw.split('/')
  if (!STATIONS.some((s) => s.id === station)) return null
  return { station, focus: focus || null }
}

export function linkKey(station, focus) {
  return focus ? `${station}/${focus}` : station
}

export function fallbackPath({ station, focus }) {
  if (station === 'disciplines' && focus) return `/discipline/${focus}`
  return STATIONS[stationIndex(station)].fallback
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'))
  } catch {
    return false
  }
}

/* Warm the 3D chunk and the fonts its textures are drawn with. */
let warm = null
export function preloadSphere() {
  if (!warm) {
    warm = Promise.all([import('./SphereExperience'), preloadFonts()]).catch(() => {
      warm = null
    })
  }
  return warm
}

export function preloadFonts() {
  if (!document.fonts?.load) return Promise.resolve()
  const faces = [
    'italic 400 40px Newsreader',
    '500 40px Newsreader',
    '400 20px Inter',
    '500 20px Inter',
    '600 20px Inter',
  ]
  const all = Promise.all(faces.map((f) => document.fonts.load(f).catch(() => {})))
  return Promise.race([all, new Promise((r) => setTimeout(r, 1500))])
}
