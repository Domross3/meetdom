import { Link } from 'react-router-dom'
import { discipline, formatMonth, projects } from '@/data/site'

export default function ProjectsPage() {
  const pinned = projects.find((project) => project.pinned)
  const rest = projects.filter((project) => !project.pinned)

  return (
    <main id="main-content" className="wrap wrap-wide">
      <header className="page-header">
        <div className="eyebrow">Projects</div>
        <h1>Selected Work</h1>
        <p>
          Projects built with AI workflows, software tools, coursework, and venture work.
        </p>
      </header>

      {pinned && (
        <Link className="project-feature" to={`/projects/${pinned.id}`}>
          <div className="feature-copy">
            <div className="feature-pin">
              <span className="mini-accent-dot" /> pinned project
            </div>
            <StatusLine project={pinned} />
            <h2>{pinned.title}</h2>
            <p className="feature-tagline">{pinned.tagline}</p>
            <p className="feature-description">{pinned.description}</p>
            <DisciplineChips keys={pinned.disciplines} />
          </div>
          <div className="feature-side">
            <span className="meta-label">// stack</span>
            <div className="tag-list">
              {pinned.tags.map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <span className="meta-label">
              {pinned.repo ? '↗ repository' : ''}
              {pinned.repo && pinned.link ? ' · ' : ''}
              {pinned.link ? '↗ live demo' : ''}
            </span>
            <span className="btn btn-primary btn-small">
              View project <span className="arr">→</span>
            </span>
          </div>
        </Link>
      )}

      <div className="project-grid">
        {rest.map((project) => (
          <Link className="project-card" key={project.id} to={`/projects/${project.id}`}>
            <StatusLine project={project} />
            <h2>{project.title}</h2>
            <p>{project.tagline}</p>
            <div className="tag-list">
              {project.tags.map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <div className="project-card-footer">
              <span>
                {project.disciplines.map((key) => discipline(key)?.label).join(' · ')}
              </span>
              <span className="go">
                view <span className="arr">→</span>
              </span>
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}

function StatusLine({ project }) {
  return (
    <div className="project-status-line">
      <span className={`project-status-dot ${project.status}`} />
      {project.status} · started {formatMonth(project.startDate)}
    </div>
  )
}

export function DisciplineChips({ keys }) {
  return (
    <div className="discipline-chips">
      {keys.map((key) => (
        <span key={key}>{discipline(key)?.label}</span>
      ))}
    </div>
  )
}
