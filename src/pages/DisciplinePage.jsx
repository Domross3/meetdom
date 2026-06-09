import { Link, useParams } from 'react-router-dom'
import {
  DISCIPLINES,
  coursesForDiscipline,
  disciplineBySlug,
  projectsForDiscipline,
  totalCredits,
} from '@/data/site'

export default function DisciplinePage() {
  const { slug } = useParams()
  const item = disciplineBySlug(slug)

  if (!item) {
    return (
      <main id="main-content" className="wrap page-not-found">
        <h1>Discipline not found</h1>
        <Link to="/disciplines">← all disciplines</Link>
      </main>
    )
  }

  const disciplineCourses = coursesForDiscipline(item.key)
  const relatedProjects = projectsForDiscipline(item.key)

  return (
    <main id="main-content" className="wrap wrap-wide">
      <div className="breadcrumbs">
        <Link to="/">home</Link>
        <span>/</span>
        <Link to="/disciplines">disciplines</Link>
        <span>/</span>
        <span>{item.label}</span>
      </div>

      <header className="discipline-header">
        <div className="discipline-watermark">
          {String(disciplineCourses.length).padStart(2, '0')}
        </div>
        <div className="discipline-rule" />
        <h1>{item.label}</h1>
        {item.epigraph ? (
          <div className="discipline-epigraph">
            <span className="epigraph-latin">{item.epigraph.latin}</span>
            <span className="epigraph-translation">{item.epigraph.translation}</span>
          </div>
        ) : (
          <p>{item.description}</p>
        )}
        <div className="discipline-stats">
          <span>
            <b>{disciplineCourses.length}</b> courses
          </span>
          <span>
            <b>{totalCredits(disciplineCourses)}</b> credits
          </span>
          {relatedProjects.length > 0 && (
            <span>
              <b>{relatedProjects.length}</b>{' '}
              {relatedProjects.length === 1 ? 'related project' : 'related projects'}
            </span>
          )}
        </div>
      </header>

      <nav className="discipline-switcher" aria-label="Switch discipline">
        {DISCIPLINES.map((discipline) => (
          <Link
            className={discipline.key === item.key ? 'active' : ''}
            key={discipline.key}
            to={`/disciplines/${discipline.slug}`}
          >
            {discipline.label}
          </Link>
        ))}
      </nav>

      <div className="section-label discipline-section-label">
        <span className="section-number">/</span>
        <span>coursework</span>
        <span className="section-line" />
        <span>{disciplineCourses.length} classes</span>
      </div>
      <div className="discipline-course-grid">
        {disciplineCourses.map((course) => (
          <article className="discipline-course-card" key={course.id}>
            <div className="discipline-course-meta">
              <span>{course.code}</span>
              <span>
                {course.semester} {course.year} · {course.credits} cr
              </span>
            </div>
            <h2>{course.name}</h2>
            <p>{course.shortAnnotation}</p>
          </article>
        ))}
      </div>

      {relatedProjects.length > 0 && (
        <>
          <div className="section-label discipline-section-label">
            <span className="section-number">/</span>
            <span>related work</span>
            <span className="section-line" />
          </div>
          <div className="related-project-grid">
            {relatedProjects.map((project) => (
              <Link key={project.id} to={`/projects/${project.id}`}>
                <h2>
                  {project.title} <span>→</span>
                </h2>
                <p>{project.tagline}</p>
              </Link>
            ))}
          </div>
        </>
      )}
    </main>
  )
}
