import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { FRONT_CSS } from '@/front/frontCss'
import { DISCIPLINES } from '@/utils/courseHelpers'
import { fallbackPath, hasWebGL, linkKey, parseHash, preloadSphere } from '@/sphere/route'

/*
 * The front door: a deliberately plain, 1990s-style home page.
 * Every link is a real link (it works with no JavaScript, for crawlers, and on
 * middle-click), but a plain click wraps this page into a sphere and pulls the
 * visitor inside it. See src/sphere/.
 */

const SphereExperience = lazy(() => import('@/sphere/SphereExperience'))

const MESSAGE = { label: 'A Message from Dom Ross', href: '/classic', station: 'about' }

const LEFT = [
  { label: 'Projects', href: '/projects', station: 'projects' },
  { label: 'Course Timeline', href: '/timeline', station: 'timeline' },
  { label: 'Letters', href: '/blog', station: 'letters' },
  { label: "A Song I'd Recommend", href: '/classic', station: 'song' },
  { label: 'Resume (PDF)', href: '/resume.pdf', external: true },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/dom-ross', external: true },
]

const RIGHT = DISCIPLINES.map((d) => ({
  label: d.slug === 'extracurricular' ? 'Classes That Count for Nothing' : d.label,
  href: `/discipline/${d.slug}`,
  station: 'disciplines',
  focus: d.slug,
}))

const WENT_KEY = 'bh-went'

function readWent() {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(WENT_KEY) || '[]'))
  } catch {
    return new Set()
  }
}

/*
 * Honors the OS "reduce motion" setting (crossfades instead of the wrap and dive).
 * Visiting with ?motion=full forces the full animation for the rest of the browser session.
 */
function forcedFullMotion() {
  try {
    if (new URLSearchParams(window.location.search).get('motion') === 'full') sessionStorage.setItem('sx-motion', 'full')
    return sessionStorage.getItem('sx-motion') === 'full'
  } catch {
    return false
  }
}

function useReducedMotion() {
  const [forced] = useState(forcedFullMotion)
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced && !forced
}

function FrontLink({ item, went, onClick }) {
  const key = item.station ? linkKey(item.station, item.focus) : undefined
  return (
    <a
      href={item.href}
      data-station={item.station}
      data-key={key}
      className={key && went.has(key) ? 'bh-went' : undefined}
      target={item.external ? '_blank' : undefined}
      rel={item.external ? 'noopener noreferrer' : undefined}
      onClick={(e) => onClick(e, item)}
    >
      {item.label}
    </a>
  )
}

export default function Front() {
  const location = useLocation()
  const navigate = useNavigate()
  const pageRef = useRef(null)
  const glOk = useMemo(hasWebGL, [])
  const reducedMotion = useReducedMotion()

  const [open, setOpen] = useState(null) // { station, focus, mode }
  const [leaving, setLeaving] = useState(false)
  const [went, setWent] = useState(readWent)

  const pendingRef = useRef(null) // set by a click, so the hash change knows to wrap
  const pushedRef = useRef(false) // did we push the hash entry ourselves?

  const target = parseHash(location.hash)
  const tStation = target?.station ?? null
  const tFocus = target?.focus ?? null

  // The hash decides whether we are inside the sphere.
  useEffect(() => {
    if (tStation && !open) {
      if (!glOk) {
        navigate(fallbackPath({ station: tStation, focus: tFocus }), { replace: true })
        return
      }
      const pending = pendingRef.current
      pendingRef.current = null
      const mode = pending && pending.station === tStation && !reducedMotion ? 'wrap' : 'direct'
      setOpen({ station: tStation, focus: tFocus, mode })
      setLeaving(false)
    } else if (!tStation && open && !leaving) {
      setLeaving(true)
    }
  }, [tStation, tFocus, open, leaving, glOk, reducedMotion, navigate])

  // Fetch the 3D chunk quietly once the page has settled.
  useEffect(() => {
    if (!glOk) return
    const t = setTimeout(() => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(() => preloadSphere())
      else preloadSphere()
    }, 2500)
    return () => clearTimeout(t)
  }, [glOk])

  const markWent = useCallback((key) => {
    setWent((prev) => {
      if (prev.has(key)) return prev
      const next = new Set(prev)
      next.add(key)
      try {
        sessionStorage.setItem(WENT_KEY, JSON.stringify([...next]))
      } catch {
        /* private mode: the purple just won't persist */
      }
      return next
    })
  }, [])

  const onLinkClick = (e, item) => {
    if (!item.station) return
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (!glOk) {
      navigate(item.href)
      return
    }
    if (open) return
    const key = linkKey(item.station, item.focus)
    markWent(key)
    pendingRef.current = { station: item.station }
    pushedRef.current = true
    preloadSphere()
    navigate({ hash: key })
  }

  const requestExit = useCallback(() => {
    if (pushedRef.current) {
      pushedRef.current = false
      navigate(-1)
    } else {
      navigate({ hash: '' }, { replace: true })
    }
  }, [navigate])

  const getOrigin = useCallback((key) => {
    const root = pageRef.current
    const station = key.split('/')[0]
    const el =
      root?.querySelector(`[data-key="${key}"]`) || root?.querySelector(`[data-station="${station}"]`)
    if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const r = el.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }, [])

  const onExited = useCallback((key) => {
    setOpen(null)
    setLeaving(false)
    pushedRef.current = false
    if (key) pageRef.current?.querySelector(`[data-key="${key}"]`)?.focus({ preventScroll: true })
  }, [])

  const warmUp = glOk ? () => preloadSphere() : undefined

  return (
    <>
      <style>{FRONT_CSS}</style>
      <div
        className="bh"
        ref={pageRef}
        aria-hidden={open ? true : undefined}
        inert={open ? '' : undefined}
        onPointerOver={warmUp}
        onFocus={warmUp}
      >
        <main id="main-content" className="bh-page">
          <h1>DOM ROSS</h1>
          <p className="bh-addr">
            University of Michigan
            <br />
            Computer Science &amp; Cognitive Science
            <br />
            Official Home Page
          </p>
          <p className="bh-msg">
            <FrontLink item={MESSAGE} went={went} onClick={onLinkClick} />
          </p>
          <div className="bh-cols">
            <ul>
              {LEFT.map((item) => (
                <li key={item.label}>
                  <FrontLink item={item} went={went} onClick={onLinkClick} />
                </li>
              ))}
            </ul>
            <ul>
              {RIGHT.map((item) => (
                <li key={item.label}>
                  <FrontLink item={item} went={went} onClick={onLinkClick} />
                </li>
              ))}
            </ul>
          </div>
          <hr />
          <p className="bh-fine">
            If you have any comments about this web page, you can e-mail me at{' '}
            <a href="mailto:michros@umich.edu">michros@umich.edu</a>. However, due to the limited number of
            personnel in my corporate office (one), all replies are handled by the CEO personally.
          </p>
          <p className="bh-fine">Copyright © 2026 Dom Ross</p>
        </main>
      </div>

      {open && (
        <Suspense fallback={null}>
          <SphereExperience
            key={`${open.station}-${open.mode}`}
            initial={open}
            mode={open.mode}
            leaving={leaving}
            reducedMotion={reducedMotion}
            pageRef={pageRef}
            getOrigin={getOrigin}
            onStationChange={(key) => navigate({ hash: key }, { replace: true })}
            onRequestExit={requestExit}
            onExited={onExited}
            onNavigate={(path) => navigate(path)}
            onWent={markWent}
          />
        </Suspense>
      )}
    </>
  )
}
