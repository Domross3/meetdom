import { Link } from 'react-router-dom'
import { DISCIPLINES, countFor, courses } from '@/data/site'

export default function DisciplinesPage() {
  return (
    <main id="main-content" className="wrap wrap-wide">
      <header className="page-header">
        <div className="eyebrow">Coursework</div>
        <h1>Disciplines</h1>
        <p>
          Two majors, three minors, and {courses.length} courses grouped across six
          disciplines.
        </p>
      </header>

      <div className="discipline-index-grid">
        {DISCIPLINES.map((item) => (
          <Link className="discipline-index-card" key={item.key} to={`/disciplines/${item.slug}`}>
            <span className="count-pill">{countFor(item.key)} courses</span>
            <h2>{item.label}</h2>
            <p>{item.description}</p>
            <span className="open-link">open →</span>
          </Link>
        ))}
      </div>
    </main>
  )
}
