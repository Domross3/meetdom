import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTheme } from '@/components/layout/ThemeProvider'
import { DISCIPLINES, countFor, projects } from '@/data/site'

const suggestions = [
  'What has he built?',
  'How does business fit in?',
  'disciplines',
  'song',
  'contact',
]

const initialEntries = [
  {
    kind: 'line',
    content: '// search my education — ask a question, or run a command',
    tone: 'dim',
  },
  {
    kind: 'line',
    content: '// examples: ask "what has he built?" · disciplines · help',
    tone: 'dim',
  },
]

function answerFor(question) {
  const query = question.toLowerCase()

  if (
    /\bai\b|agent|mcp|claude|project|build|built|workflow|resume|aspera|software/.test(
      query
    )
  ) {
    return {
      answer:
        'I build with AI agents, MCPs, Claude skills, and multi-agent workflows. Aspera uses these workflows across a mobile app, web dashboard, API, and Chrome extension. Resume Tailorer uses five specialized agents and a deterministic PDF renderer.',
      sources: [
        ['Aspera', '/projects/aspera'],
        ['Resume Tailorer', '/projects/resume-bot'],
        ['Writing', '/writing'],
      ],
    }
  }

  if (/business|finance|startup|venture|market|solstove|strategy/.test(query)) {
    return {
      answer:
        'I minor in Business and Entrepreneurship. My coursework includes finance, strategy, leadership, and venture development. I served as finance lead for SolStove and helped secure $5,500 in grant funding.',
      sources: [
        ['Business', '/disciplines/business'],
        ['Entrepreneurship', '/disciplines/entrepreneurship'],
        ['SolStove', '/projects/solstove'],
      ],
    }
  }

  if (/mind|cognit|behav|brain|think|psych|decision/.test(query)) {
    return {
      answer:
        'My Cognitive Science major covers computation, decision-making, behavior, psychology, and philosophy of mind.',
      sources: [['Cognitive Science', '/disciplines/cognitive-science']],
    }
  }

  return {
    answer:
      'No matching answer is stored for that question. Use disciplines, projects, timeline, writing, song, or contact.',
    sources: [],
  }
}

export default function TerminalSearch() {
  const [entries, setEntries] = useState(initialEntries)
  const [value, setValue] = useState('')
  const inputRef = useRef(null)
  const bodyRef = useRef(null)
  const navigate = useNavigate()
  const { toggleTheme } = useTheme()

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight
  }, [entries])

  function append(...nextEntries) {
    setEntries((current) => [...current, ...nextEntries])
  }

  function jumpTo(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function run(raw) {
    const command = raw.trim()
    if (!command) return

    const [first, ...rest] = command.split(/\s+/)
    const keyword = first.toLowerCase()
    const argument = rest.join(' ').replace(/^["']|["']$/g, '')
    const echo = { kind: 'echo', content: command }

    if (keyword === 'clear' || keyword === 'cls') {
      setEntries(initialEntries)
      return
    }

    if (keyword === 'help' || keyword === '?') {
      append(echo, {
        kind: 'help',
        items: [
          ['ask "..."', 'answer a stored question'],
          ['disciplines', 'list the six academic tracks'],
          ['projects', 'list selected work'],
          ['timeline', 'open the course timeline'],
          ['writing', 'open writing'],
          ['song', 'open the song recommendation module'],
          ['contact', 'show email and LinkedIn'],
          ['theme', 'toggle light and dark'],
          ['clear', 'clear the terminal'],
        ],
      })
      return
    }

    if (keyword === 'disciplines' || keyword === 'classes') {
      append(echo, { kind: 'disciplines' })
      setTimeout(() => jumpTo('disciplines'), 50)
      return
    }

    if (keyword === 'projects' || keyword === 'work') {
      append(echo, { kind: 'projects' })
      setTimeout(() => jumpTo('work'), 50)
      return
    }

    if (keyword === 'song' || keyword === 'music') {
      append(echo, { kind: 'line', content: 'Opening the song recommendation module.', tone: 'dim' })
      setTimeout(() => jumpTo('song'), 50)
      return
    }

    if (keyword === 'contact' || keyword === 'email') {
      append(echo, { kind: 'contact' })
      return
    }

    if (keyword === 'theme') {
      toggleTheme()
      append(echo, { kind: 'line', content: 'Theme toggled.', tone: 'dim' })
      return
    }

    if (keyword === 'timeline') {
      append(echo, { kind: 'line', content: 'Opening timeline.', tone: 'success' })
      setTimeout(() => navigate('/timeline'), 250)
      return
    }

    if (keyword === 'writing') {
      append(echo, { kind: 'line', content: 'Opening writing.', tone: 'success' })
      setTimeout(() => navigate('/writing'), 250)
      return
    }

    const question = keyword === 'ask' || keyword === 'search' ? argument : command
    append(echo, { kind: 'answer', ...answerFor(question || command) })
  }

  function submit(event) {
    event.preventDefault()
    const command = value
    setValue('')
    run(command)
  }

  function handleKeyDown(event) {
    if (event.key !== 'Enter') return
    event.preventDefault()
    const command = event.currentTarget.value
    setValue('')
    run(command)
  }

  return (
    <div
      className="terminal"
      onClick={(event) => {
        if (!event.target.closest('a') && !event.target.closest('button')) {
          inputRef.current?.focus()
        }
      }}
    >
      <div className="terminal-head">
        <span>
          search — <b>dom@portal</b>:~
        </span>
        <div className="terminal-pips">
          <span className="live" />
          <span />
          <span />
        </div>
      </div>

      <div className="terminal-body" ref={bodyRef} aria-live="polite">
        {entries.map((entry, index) => (
          <TerminalEntry entry={entry} key={`${entry.kind}-${index}`} />
        ))}
        {entries.length === initialEntries.length && (
          <div className="terminal-chips">
            {suggestions.map((suggestion) => (
              <button key={suggestion} type="button" onClick={() => run(suggestion)}>
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>

      <form className="terminal-input-line" onSubmit={submit}>
        <span className="terminal-prompt">
          search<span>~</span>$
        </span>
        <input
          ref={inputRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="ask a question, or type a command..."
          autoComplete="off"
          autoCapitalize="off"
          spellCheck="false"
          aria-label="Search the site"
        />
        <span className="terminal-caret" />
      </form>
    </div>
  )
}

function TerminalEntry({ entry }) {
  if (entry.kind === 'echo') {
    return (
      <div className="terminal-line">
        <span className="terminal-prompt">
          search<span>~</span>$
        </span>{' '}
        <span className="terminal-echo">{entry.content}</span>
      </div>
    )
  }

  if (entry.kind === 'help') {
    return (
      <div className="terminal-group">
        <div className="terminal-dim">commands:</div>
        {entry.items.map(([command, description]) => (
          <div className="terminal-help-row" key={command}>
            <span>{command}</span>
            <span>{description}</span>
          </div>
        ))}
      </div>
    )
  }

  if (entry.kind === 'disciplines') {
    return (
      <div className="terminal-group">
        {DISCIPLINES.map((item, index) => (
          <Link className="terminal-item" key={item.key} to={`/disciplines/${item.slug}`}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <span>
              <b>{item.label}</b> — {countFor(item.key)} courses →
            </span>
          </Link>
        ))}
      </div>
    )
  }

  if (entry.kind === 'projects') {
    return (
      <div className="terminal-group">
        {projects.map((project) => (
          <Link className="terminal-item" key={project.id} to={`/projects/${project.id}`}>
            <span>{project.status === 'active' ? '●' : '○'}</span>
            <span>
              <b>{project.title}</b> — {project.tagline} →
            </span>
          </Link>
        ))}
      </div>
    )
  }

  if (entry.kind === 'contact') {
    return (
      <div className="terminal-group">
        <div className="terminal-contact">
          <span>email</span>
          <a href="mailto:michros@umich.edu">michros@umich.edu</a>
        </div>
        <div className="terminal-contact">
          <span>linkedin</span>
          <a href="https://www.linkedin.com/in/dom-ross" target="_blank" rel="noreferrer">
            /in/dom-ross ↗
          </a>
        </div>
      </div>
    )
  }

  if (entry.kind === 'answer') {
    return (
      <div className="terminal-answer">
        <div className="terminal-answer-label">[ answer ]</div>
        <p>{entry.answer}</p>
        {entry.sources.length > 0 && (
          <div className="terminal-sources">
            {entry.sources.map(([label, href]) => (
              <Link key={href} to={href}>
                → {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={`terminal-line terminal-${entry.tone || 'dim'}`}>{entry.content}</div>
  )
}
