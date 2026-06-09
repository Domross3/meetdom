import { useState } from 'react'
import { SONGS } from '@/data/site'

const MAX_RECOMMENDATIONS = 3

export default function SongRec() {
  const [history, setHistory] = useState([])

  function pickSong() {
    if (history.length >= MAX_RECOMMENDATIONS) return
    const available = SONGS.filter((song) => !history.some((item) => item.url === song.url))
    const pool = available.length ? available : SONGS
    const selected = pool[Math.floor(Math.random() * pool.length)]
    setHistory((current) => [...current, selected])
  }

  const current = history.at(-1)
  const done = history.length >= MAX_RECOMMENDATIONS

  return (
    <section className="home-section" id="song">
      <div className="wrap home-wrap song-grid">
        <div>
          <div className="section-label">
            <span className="section-number">03</span>
            <span>song recommendation</span>
            <span className="section-line" />
          </div>
          <h2 className="song-heading">Want a song rec?</h2>
          <p className="song-lead">Three recommendations. No repeats.</p>
        </div>

        <div className="song-panel">
          <div className="song-panel-head">
            <span>now playing</span>
            <span>
              {history.length} / {MAX_RECOMMENDATIONS} used
            </span>
          </div>
          <div className="song-tokens">
            {Array.from({ length: MAX_RECOMMENDATIONS }, (_, index) => (
              <span className={index < history.length ? 'used' : ''} key={index} />
            ))}
          </div>

          <div className="song-output">
            {!current ? (
              <button className="song-button" type="button" onClick={pickSong}>
                hit me →
              </button>
            ) : (
              <>
                <span className="song-index">
                  {done ? 'final rec' : `rec ${history.length} of ${MAX_RECOMMENDATIONS}`}
                </span>
                <a className="spotify-link" href={current.url} target="_blank" rel="noreferrer">
                  ♫ {current.title} — {current.artist}
                </a>
                {done ? (
                  <span className="song-done">All three recommendations used.</span>
                ) : (
                  <button className="song-button" type="button" onClick={pickSong}>
                    {history.length === 2 ? 'last one →' : 'another one →'}
                  </button>
                )}
              </>
            )}
          </div>

          {history.length > 1 && (
            <div className="previous-songs">
              <span>previous</span>
              {history.slice(0, -1).map((song) => (
                <a key={song.url} href={song.url} target="_blank" rel="noreferrer">
                  {song.title} — {song.artist}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
