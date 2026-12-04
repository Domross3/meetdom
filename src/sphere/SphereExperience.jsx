import { useEffect, useMemo, useRef, useState } from 'react'
import './sphere.css'
import { createEngine } from './engine'
import { buildContent, panelFor } from './content'
import { snapshotFront } from './snapshot'
import { linkKey, preloadFonts, STATIONS, stationIndex } from './route'

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()))

export default function SphereExperience(props) {
  const { initial, mode, leaving, reducedMotion } = props
  const propsRef = useRef(props)
  propsRef.current = props

  const hostRef = useRef(null)
  const engineRef = useRef(null)
  const content = useMemo(buildContent, [])
  const [index, setIndex] = useState(() => stationIndex(initial.station))
  const indexRef = useRef(index)
  const [focus] = useState(initial.focus)
  const [uiIn, setUiIn] = useState(false)
  const [hover, setHover] = useState(null)
  const [songIdx, setSongIdx] = useState(() => Math.floor(Math.random() * content.songs.length))
  const songRef = useRef(songIdx)
  songRef.current = songIdx

  const keyFor = (i) => linkKey(STATIONS[i].id, STATIONS[i].id === 'disciplines' ? focus : null)

  // Create the engine, then enter: wrap the page (from a click) or fade straight in (deep link).
  useEffect(() => {
    let dead = false
    let engine = null
    const start = async () => {
      await preloadFonts()
      if (dead) return
      engine = createEngine({
        container: hostRef.current,
        content,
        reducedMotion,
        song: { song: content.songs[songRef.current], index: songRef.current },
        onStation: (i) => {
          indexRef.current = i
          setIndex(i)
          setHover(null)
          propsRef.current.onStationChange(keyFor(i))
        },
        onHover: (info, x, y) => setHover(info ? { ...info, x, y } : null),
        onPick: (info) => {
          const a = info.action
          if (a.type === 'route') propsRef.current.onNavigate(a.path)
          else if (a.type === 'url') window.open(a.href, '_blank', 'noopener,noreferrer')
        },
        onFatal: () => propsRef.current.onRequestExit(),
      })
      engineRef.current = engine
      const idx = stationIndex(initial.station)
      let snapshot = null
      if (mode === 'wrap') {
        snapshot = await snapshotFront(propsRef.current.pageRef.current, engine.pixelRatio).catch(() => null)
      }
      if (dead) return
      if (snapshot) {
        await engine.enterWrap({
          snapshot,
          origin: propsRef.current.getOrigin(linkKey(initial.station, initial.focus)),
          index: idx,
          focus: initial.focus,
        })
      } else {
        await engine.enterDirect({ index: idx, focus: initial.focus })
      }
      if (!dead) {
        setUiIn(true)
        hostRef.current?.focus({ preventScroll: true })
      }
    }
    start().catch((err) => {
      console.error(err)
      if (!dead) propsRef.current.onRequestExit()
    })
    return () => {
      dead = true
      engine?.dispose()
      engineRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Leave: unwrap back onto the page, landing on the link for wherever we are now.
  useEffect(() => {
    if (!leaving) return
    setUiIn(false)
    setHover(null)
    const run = async () => {
      const engine = engineRef.current
      const key = keyFor(indexRef.current)
      if (!engine) return key
      propsRef.current.onWent(key)
      await nextFrame()
      await nextFrame()
      const snapshot = reducedMotion
        ? null
        : await snapshotFront(propsRef.current.pageRef.current, engine.pixelRatio).catch(() => null)
      await engine.leave({ snapshot, origin: propsRef.current.getOrigin(key) })
      return key
    }
    run()
      .then((key) => propsRef.current.onExited(key))
      .catch(() => propsRef.current.onExited())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving])

  // Keyboard: arrows/space step, Esc leaves, digits jump.
  useEffect(() => {
    if (!uiIn) return
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const engine = engineRef.current
      if (!engine) return
      const onControl = e.target.closest?.('a, button')
      if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !onControl)) {
        e.preventDefault()
        engine.go(1)
      } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault()
        engine.go(-1)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        propsRef.current.onRequestExit()
      } else if (/^[1-9]$/.test(e.key) && Number(e.key) <= STATIONS.length) {
        engine.goTo(Number(e.key) - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [uiIn])

  const song = content.songs[songIdx]
  const station = STATIONS[index]
  const panel = panelFor(station.id, { content, focus: station.id === 'disciplines' ? focus : null, song })

  const nextSong = () => {
    const i = (songIdx + 1 + Math.floor(Math.random() * (content.songs.length - 1))) % content.songs.length
    setSongIdx(i)
    engineRef.current?.setSong(content.songs[i], i)
  }

  const routeClick = (e, path) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    propsRef.current.onNavigate(path)
  }

  return (
    <div
      className="sx"
      ref={hostRef}
      tabIndex={-1}
      role="region"
      aria-roledescription="3D tour"
      aria-label="Dom Ross, inside the sphere"
    >
      <div className={`sx-ui${uiIn ? ' in' : ''}`}>
        <a
          className="sx-return"
          href="/"
          onClick={(e) => {
            e.preventDefault()
            propsRef.current.onRequestExit()
          }}
        >
          Return to the plain page
        </a>

        <section className="sx-panel" aria-live="polite">
          <div className="sx-main">
            <p className="sx-kicker">
              {String(index + 1).padStart(2, '0')} · {station.label}
            </p>
            <h2 className="sx-title">{panel.title}</h2>
            {panel.body && <p className="sx-body">{panel.body}</p>}
            {(panel.links.length > 0 || panel.action) && (
              <ul className="sx-links">
                {panel.links.map((l) => (
                  <li key={l.label}>
                    {l.path ? (
                      <a href={l.path} onClick={(e) => routeClick(e, l.path)}>
                        {l.label}
                      </a>
                    ) : (
                      <a href={l.href} target={l.external ? '_blank' : undefined} rel={l.external ? 'noopener noreferrer' : undefined}>
                        {l.label}
                      </a>
                    )}
                  </li>
                ))}
                {panel.action?.type === 'next-song' && (
                  <li>
                    <button type="button" onClick={nextSong}>
                      {panel.action.label}
                    </button>
                  </li>
                )}
              </ul>
            )}
          </div>
          <div className="sx-meta">
            <span className="sx-count">
              {index + 1} / {STATIONS.length}
            </span>
            <div className="sx-arrows">
              <button type="button" aria-label="Previous" onClick={() => engineRef.current?.go(-1)}>
                ←
              </button>
              <button type="button" aria-label="Next" onClick={() => engineRef.current?.go(1)}>
                →
              </button>
            </div>
            <span className="sx-hint">arrows to move · drag to look · esc to leave</span>
          </div>
        </section>
      </div>

      {hover && (
        <div className="sx-tip" style={{ transform: `translate(${hover.x + 16}px, ${hover.y + 16}px)` }} aria-hidden="true">
          <strong>{hover.title}</strong>
          {hover.sub && <span>{hover.sub}</span>}
        </div>
      )}
    </div>
  )
}
