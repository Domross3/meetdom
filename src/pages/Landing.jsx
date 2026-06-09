import { Link } from 'react-router-dom'
import TerminalSearch from '@/components/landing/TerminalSearch'
import SongRec from '@/components/landing/SongRec'
import {
  DISCIPLINES,
  SKILLS,
  countFor,
  creditsFor,
  courses,
  projects,
} from '@/data/site'

function SectionLabel({ number, children, meta }) {
  return (
    <div className="section-label">
      <span className="section-number">{number}</span>
      <span>{children}</span>
      <span className="section-line" />
      {meta && <span>{meta}</span>}
    </div>
  )
}

export default function Landing() {
  const sortedProjects = [...projects].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1
    if (!a.pinned && b.pinned) return 1
    return b.startDate.localeCompare(a.startDate)
  })
  const marquee = [...SKILLS, ...SKILLS]

  return (
    <main id="main-content">
      <header className="home-hero">
        <div className="wrap home-wrap">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="eyebrow">
                University of Michigan · Computer Science &amp; Cognitive Science
              </div>
              <h1>Welcome to my education.</h1>
              <p className="hero-pitch">
                I study Computer Science and Cognitive Science at the University of Michigan,
                with minors in Business, Philosophy, and Entrepreneurship. I build with AI
                agents, MCPs, Claude skills, and multi-agent workflows. I use these tools to
                develop projects and improve the workflows around them. This site documents my
                coursework, projects, and writing.
              </p>
              <div className="button-row">
                <Link className="btn btn-primary" to="/timeline">
                  View full timeline <span className="arr">→</span>
                </Link>
                <a className="btn btn-ghost" href="#disciplines">
                  Explore disciplines <span className="arr">↓</span>
                </a>
              </div>
            </div>

            <div>
              <TerminalSearch />
              <div className="hero-stats">
                <Stat label="majors" value="02" />
                <Stat label="minors" value="03" />
                <Stat label="disciplines" value="06" />
                <Stat label="courses" value={String(courses.length).padStart(2, '0')} accent />
              </div>
            </div>
          </div>

          <div className="skills-marquee">
            <div className="marquee-label">
              <span className="mini-accent-dot" /> skills //
            </div>
            <div className="marquee-mask">
              <div className="marquee-track">
                {marquee.map((skill, index) => (
                  <span key={`${skill}-${index}`}>{skill}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="home-section" id="disciplines">
        <div className="wrap home-wrap">
          <SectionLabel
            number="01"
            meta={`${DISCIPLINES.length} disciplines · ${courses.length} courses`}
          >
            explore by discipline
          </SectionLabel>
          <div className="discipline-tiles">
            {DISCIPLINES.map((item) => {
              const earned = creditsFor(item.key)
              const target = item.requiredCredits || earned || 1
              const percent = Math.min(Math.round((earned / target) * 100), 100)
              const label = item.requiredCredits
                ? earned >= item.requiredCredits
                  ? `${earned} / ${item.requiredCredits} credits`
                  : `${earned} / ${item.requiredCredits} credits`
                : `${earned} credits`

              return (
                <Link
                  className="discipline-tile"
                  key={item.key}
                  to={`/disciplines/${item.slug}`}
                >
                  <span className="tile-glow" />
                  <div className="tile-top">
                    <span className="count-pill">{countFor(item.key)} courses</span>
                    <span className="arr">→</span>
                  </div>
                  <h2>{item.label}</h2>
                  <p>{item.description}</p>
                  <div className="progress-track">
                    <i style={{ width: `${percent}%` }} />
                  </div>
                  <div className="progress-caption">
                    <span>{label}</span>
                    <span>{percent}%</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <section className="home-section" id="work">
        <div className="wrap home-wrap">
          <SectionLabel number="02" meta="current and paused projects">
            selected work
          </SectionLabel>
          <div className="project-deploys">
            {sortedProjects.map((project) => (
              <Link className="project-deploy" key={project.id} to={`/projects/${project.id}`}>
                <div className="deploy-status">
                  <span className={`project-status-dot ${project.status}`} />
                  {project.status}
                </div>
                <div className="deploy-main">
                  <h2>{project.title}</h2>
                  <p>{project.tagline}</p>
                </div>
                <div className="deploy-tags">
                  {project.tags.map((tag) => (
                    <span className="tag" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <SongRec />

      <section className="home-section" id="identity">
        <div className="wrap home-wrap">
          <SectionLabel number="04" meta="contact">
            identity
          </SectionLabel>
          <div className="identity-grid">
            <div className="portrait">
              <img src="/headshot.jpg" alt="Dominic Ross" />
              <span className="portrait-fallback">DR</span>
              <span className="portrait-corner corner-1" />
              <span className="portrait-corner corner-2" />
              <span className="portrait-corner corner-3" />
              <span className="portrait-corner corner-4" />
            </div>
            <div>
              <h2 className="identity-name">Dominic Ross</h2>
              <dl className="identity-meta">
                <div>
                  <dt>at</dt>
                  <dd>University of Michigan</dd>
                </div>
                <div>
                  <dt>studying</dt>
                  <dd>
                    Computer Science &amp; Cognitive Science · minors in Business, Philosophy,
                    Entrepreneurship
                  </dd>
                </div>
                <div>
                  <dt>into</dt>
                  <dd>
                    AI agents, MCPs, Claude skills, multi-agent workflows, and AI-assisted
                    development
                  </dd>
                </div>
              </dl>
              <div className="button-row identity-links">
                <a className="btn btn-ghost" href="mailto:michros@umich.edu">
                  michros@umich.edu
                </a>
                <a
                  className="btn btn-ghost"
                  href="https://www.linkedin.com/in/dom-ross"
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

function Stat({ label, value, accent = false }) {
  return (
    <div className="hero-stat">
      <div className="stat-key">{label}</div>
      <div className={accent ? 'stat-value accent-value' : 'stat-value'}>{value}</div>
    </div>
  )
}
