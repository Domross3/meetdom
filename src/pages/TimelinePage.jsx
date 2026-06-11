import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DISCIPLINES,
  GRADUATION_CREDITS,
  courses,
  discipline,
  semesters,
  totalCredits,
} from '@/data/site'

function semesterId(label, index) {
  return `${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${index}`
}

export default function TimelinePage() {
  const semesterGroups = useMemo(() => semesters('newest'), [])
  const [activeIndex, setActiveIndex] = useState(0)
  const [filter, setFilter] = useState('all')
  const [openCourses, setOpenCourses] = useState(new Set())
  const sectionRefs = useRef([])

  useEffect(() => {
    const visible = new Set()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const index = Number(entry.target.dataset.index)
          if (entry.isIntersecting) visible.add(index)
          else visible.delete(index)
        }
        if (visible.size > 0) setActiveIndex(Math.max(...visible))
      },
      { rootMargin: '-8% 0px -78% 0px', threshold: 0 }
    )

    sectionRefs.current.forEach((node) => node && observer.observe(node))
    return () => observer.disconnect()
  }, [semesterGroups])

  const accumulated = useMemo(() => {
    const counts = Object.fromEntries(DISCIPLINES.map((item) => [item.key, 0]))
    let total = 0

    semesterGroups.slice(activeIndex).forEach((group) => {
      group.courses.forEach((course) => {
        total += course.credits
        course.disciplines.forEach((key) => {
          counts[key] += course.credits
        })
      })
    })

    return { counts, total }
  }, [activeIndex, semesterGroups])

  const disciplineTotals = useMemo(
    () =>
      Object.fromEntries(
        DISCIPLINES.map((item) => [
          item.key,
          courses
            .filter((course) => course.disciplines.includes(item.key))
            .reduce((sum, course) => sum + course.credits, 0),
        ])
      ),
    []
  )

  const years = courses.map((course) => course.year)

  function scrollToSemester(index) {
    sectionRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function toggleCourse(id) {
    setOpenCourses((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <main id="main-content" className="wrap wrap-wide timeline-page">
      <div className="timeline-stat-strip">
        <TimelineStat label="courses" value={courses.length} />
        <TimelineStat label="credits" value={totalCredits()} />
        <TimelineStat label="disciplines" value="05" />
        <TimelineStat
          label="span"
          value={`${Math.min(...years)}→${String(Math.max(...years)).slice(2)}`}
        />
      </div>

      <div className="timeline-layout">
        <aside className="timeline-rail">
          <div>
            <div className="rail-label">Now reading</div>
            <div className="now-reading">{semesterGroups[activeIndex]?.label}</div>
          </div>

          <div>
            <div className="rail-label">Progress as you scroll</div>
            <ProgressBar
              label="Total credits"
              value={accumulated.total}
              target={GRADUATION_CREDITS}
              countLabel={`${accumulated.total}/${GRADUATION_CREDITS} cr`}
            />

            <button
              className={`filter-all ${filter === 'all' ? 'active' : ''}`}
              type="button"
              onClick={() => setFilter('all')}
            >
              ◇ all disciplines
            </button>

            <div className="discipline-progress-list">
              {DISCIPLINES.map((item) => {
                const value = accumulated.counts[item.key]
                const target = item.requiredCredits || disciplineTotals[item.key] || 1
                return (
                  <button
                    className={`discipline-progress ${
                      filter === item.key ? 'active' : ''
                    }`}
                    key={item.key}
                    type="button"
                    onClick={() => setFilter(item.key)}
                  >
                    <ProgressBar
                      label={item.label}
                      value={value}
                      target={target}
                      countLabel={
                        item.requiredCredits
                          ? `${value}/${item.requiredCredits} cr`
                          : `${value} cr`
                      }
                      compact
                    />
                  </button>
                )
              })}
            </div>
            <p className="filter-hint">Select a discipline to filter the course list.</p>
          </div>

          <div>
            <div className="rail-label">Jump to semester</div>
            <nav className="semester-jump" aria-label="Jump to semester">
              {semesterGroups.map((group, index) => (
                <button
                  className={index === activeIndex ? 'active' : ''}
                  key={group.label}
                  type="button"
                  onClick={() => scrollToSemester(index)}
                >
                  {group.label}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        <div className="timeline-spine">
          {semesterGroups.map((group, index) => (
            <section
              className={`semester-section ${index === activeIndex ? 'active' : ''}`}
              id={semesterId(group.label, index)}
              data-index={index}
              key={group.label}
              ref={(node) => {
                sectionRefs.current[index] = node
              }}
            >
              <header className="semester-header">
                <h2>{group.label}</h2>
                <p>
                  {group.courses.length} {group.courses.length === 1 ? 'course' : 'courses'} ·{' '}
                  {totalCredits(group.courses)} credits
                </p>
              </header>

              {group.courses.map((course) => {
                const id = course.id
                const isOpen = openCourses.has(id)
                const matches =
                  filter === 'all' || course.disciplines.includes(filter)

                return (
                  <article
                    className={`timeline-course ${matches ? '' : 'dim'} ${
                      course.longAnnotation ? 'expandable' : ''
                    }`}
                    key={id}
                  >
                    <div className="course-code">{course.code}</div>
                    <div className="course-main">
                      <h3>
                        {course.name} <span>{course.credits} cr</span>
                      </h3>
                      <p>{course.shortAnnotation}</p>
                      {course.disciplines.length > 0 && (
                        <div className="discipline-chips">
                          {course.disciplines.map((key) => {
                            const item = discipline(key)
                            return (
                              <Link key={key} to={`/disciplines/${item?.slug}`}>
                                {item?.label}
                              </Link>
                            )
                          })}
                        </div>
                      )}
                      {course.longAnnotation && (
                        <>
                          <button
                            className="course-expand"
                            type="button"
                            onClick={() => toggleCourse(id)}
                          >
                            {isOpen ? '− show less' : '+ read more'}
                          </button>
                          {isOpen && <div className="course-long">{course.longAnnotation}</div>}
                        </>
                      )}
                    </div>
                  </article>
                )
              })}
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}

function TimelineStat({ label, value }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function ProgressBar({ label, value, target, countLabel, compact = false }) {
  const complete = value >= target
  const percent = Math.min((value / target) * 100, 100)

  return (
    <div className={`rail-progress ${compact ? 'compact' : 'total'} ${complete ? 'complete' : ''}`}>
      <div className="rail-progress-top">
        <span>{label}</span>
        <span>{countLabel}</span>
      </div>
      <div className="rail-track">
        <i style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
