import { Link, useParams } from 'react-router-dom'
import { discipline, formatMonth, projects } from '@/data/site'
import { DisciplineChips } from '@/pages/ProjectsPage'

export default function ProjectDetailPage() {
  const { id } = useParams()
  const project = projects.find((item) => item.id === id)

  if (!project) {
    return (
      <main id="main-content" className="wrap page-not-found">
        <h1>Project not found</h1>
        <Link to="/projects">← all projects</Link>
      </main>
    )
  }

  const index = projects.indexOf(project)
  const previous = projects[(index - 1 + projects.length) % projects.length]
  const next = projects[(index + 1) % projects.length]

  return (
    <main id="main-content" className="wrap">
      <div className="breadcrumbs">
        <Link to="/">home</Link>
        <span>/</span>
        <Link to="/projects">projects</Link>
        <span>/</span>
        <span>{project.title}</span>
      </div>

      <header className="project-detail-header">
        <div className="project-status-line">
          <span className={`project-status-dot ${project.status}`} />
          {project.status} · started {formatMonth(project.startDate)}
        </div>
        <h1>{project.title}</h1>
        <p>{project.tagline}</p>
        <DisciplineChips keys={project.disciplines} />
        <div className="button-row">
          {project.link && (
            <a className="btn btn-primary" href={project.link} target="_blank" rel="noreferrer">
              Live demo ↗
            </a>
          )}
          {project.repo && (
            <a className="btn btn-ghost" href={project.repo} target="_blank" rel="noreferrer">
              Repository ↗
            </a>
          )}
        </div>
      </header>

      <div className="project-detail-layout">
        <article className="project-prose">
          {project.update && (
            <div className="project-update" role="note">
              <span className="project-update-label">Update</span>
              <p>{project.update}</p>
            </div>
          )}
          {project.images?.length > 0 && (
            <div className="project-gallery">
              {project.images.map((image) => (
                <figure key={image.src}>
                  <img src={image.src} alt={image.caption || project.title} loading="lazy" />
                  {image.caption && <figcaption>{image.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}
          <p className="project-lede">{project.description}</p>
          {project.details && (
            <>
              <h2>How it works</h2>
              <p>{project.details}</p>
            </>
          )}
          {project.linkCaveats && <p className="project-caveat">{project.linkCaveats}</p>}

          <nav className="project-next-prev" aria-label="Other projects">
            <Link to={`/projects/${previous.id}`}>← {previous.title}</Link>
            <Link to={`/projects/${next.id}`}>{next.title} →</Link>
          </nav>
        </article>

        <aside className="project-sidebar">
          <div className="side-panel">
            <div className="panel-label">Details</div>
            <div className="panel-row">
              <span>status</span>
              <span>{project.status}</span>
            </div>
            <div className="panel-row">
              <span>started</span>
              <span>{formatMonth(project.startDate)}</span>
            </div>
            <div className="panel-row">
              <span>fields</span>
              <span>
                {project.disciplines.map((key) => discipline(key)?.label).join(', ')}
              </span>
            </div>
          </div>

          <div className="side-panel">
            <div className="panel-label">Stack</div>
            <div className="tag-list">
              {project.tags.map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {project.resources?.length > 0 && (
            <div className="side-panel">
              <div className="panel-label">Resources</div>
              <div className="resource-list">
                {project.resources.map((resource) => (
                  <a key={resource.url} href={resource.url} target="_blank" rel="noreferrer">
                    {resource.label} <span>↗</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </main>
  )
}
