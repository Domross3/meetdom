import { projects } from '@/data/projects'
import { posts } from '@/data/posts'
import { songs } from '@/data/songs'
import courses from '@/data/courses'
import { DISCIPLINES, groupBySemester } from '@/utils/courseHelpers'

/* Everything inside the sphere is derived from the same data files as the rest of the site. */

export const ABOUT =
  "I am majoring in computer science and cognitive science at the University of Michigan, with minors in business, philosophy, and entrepreneurship. Michigan ranks top 10 in all five, which is probably less of a flex and more an explanation for why I haven't graduated yet. I developed this website to make my education more interactive and engaging."

export function buildContent() {
  const pinnedFirst = (a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)
  const semesters = groupBySemester(courses).reverse() // oldest first
  return {
    projects: [...projects].sort(pinnedFirst),
    letters: [...posts].sort((a, b) => pinnedFirst(a, b) || b.date.localeCompare(a.date)),
    songs,
    semesters,
    timeline: semesters.flatMap((s) => s.courses.map((c) => ({ ...c, semesterLabel: s.label }))),
    disciplines: DISCIPLINES.map((d) => ({
      ...d,
      count: courses.filter((c) => c.disciplines.includes(d.key)).length,
    })),
  }
}

const STATUS = { 'in-progress': 'In progress', completed: 'Completed', paused: 'Paused' }
export const statusLabel = (s) => STATUS[s] || s

export function formatDate(iso) {
  const d = new Date(`${iso}T12:00:00`)
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

/* What the bottom panel says at each station. */
export function panelFor(stationId, { content, focus, song }) {
  switch (stationId) {
    case 'about':
      return {
        title: 'Dom Ross',
        body: ABOUT,
        links: [
          { label: 'michros@umich.edu', href: 'mailto:michros@umich.edu' },
          { label: 'LinkedIn ↗', href: 'https://www.linkedin.com/in/dom-ross', external: true },
          { label: 'Resume (PDF) ↗', href: '/resume.pdf', external: true },
        ],
      }
    case 'projects':
      return {
        title: 'Projects',
        body: 'Things I am building, have built, or have paused. Click a card to open it.',
        links: [
          ...content.projects.map((p) => ({ label: p.title, path: `/projects/${p.id}` })),
          { label: 'All projects →', path: '/projects' },
        ],
      }
    case 'timeline': {
      const first = content.semesters[0]?.label
      const last = content.semesters[content.semesters.length - 1]?.label
      return {
        title: 'Course timeline',
        body: `${content.timeline.length} courses, ${first} to ${last}, spiraling upward and colored by discipline. Hover a block to read it.`,
        links: [{ label: 'Walk the full timeline →', path: '/timeline' }],
      }
    }
    case 'disciplines': {
      const d = content.disciplines.find((x) => x.slug === focus)
      return {
        title: d ? d.label : 'Disciplines',
        body: d
          ? d.description
          : 'The fields my courses fall into. Each orb is sized by how many of my courses touch it.',
        links: content.disciplines.map((x) => ({ label: x.label, path: `/discipline/${x.slug}` })),
      }
    }
    case 'letters':
      return {
        title: 'Letters',
        body: 'Writing and talks. Click a page to read it.',
        links: [
          ...content.letters.map((p) => ({ label: p.title, path: `/blog/${p.id}` })),
          { label: 'All writing →', path: '/blog' },
        ],
      }
    case 'song':
      return {
        title: song ? song.title : "A song I'd recommend",
        body: song ? `${song.artist}. A song I'd recommend.` : '',
        links: song ? [{ label: 'Listen on Spotify ↗', href: song.url, external: true }] : [],
        action: { label: 'Another one ↻', type: 'next-song' },
      }
    default:
      return { title: '', body: '', links: [] }
  }
}
