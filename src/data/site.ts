import courses from '@/data/courses'
import { posts } from '@/data/posts'
import { projects } from '@/data/projects'
import type { Course, Discipline, Semester, SemesterGroup } from '@/types'

export interface DisciplineDefinition {
  slug: string
  key: Discipline
  label: string
  kind: 'Major' | 'Minor' | 'For fun'
  description: string
  /** Optional epigraph shown in place of the description on the discipline detail page. */
  epigraph?: { latin: string; translation: string }
  requiredCredits: number
}

export interface Song {
  title: string
  artist: string
  url: string
}

export const GRADUATION_CREDITS = 120

export const DISCIPLINES: DisciplineDefinition[] = [
  {
    slug: 'cs',
    key: 'CS',
    label: 'Computer Science',
    kind: 'Major',
    description: 'Systems, algorithms, artificial intelligence, and software development.',
    epigraph: {
      latin: 'Te occidere possunt sed te edere non possunt nefas est.',
      translation: '“They can kill you, but the legalities of eating you are quite a bit dicier.”',
    },
    requiredCredits: 55,
  },
  {
    slug: 'cognitive-science',
    key: 'CogSci',
    label: 'Cognitive Science',
    kind: 'Major',
    description: 'Computation, decision-making, behavior, and mental processes.',
    requiredCredits: 27,
  },
  {
    slug: 'business',
    key: 'Business',
    label: 'Business',
    kind: 'Minor',
    description: 'Finance, strategy, organizations, leadership, and markets.',
    requiredCredits: 19,
  },
  {
    slug: 'philosophy',
    key: 'Philosophy',
    label: 'Philosophy',
    kind: 'Minor',
    description: 'Ethics, mind, reasoning, and emerging technology.',
    requiredCredits: 15,
  },
  {
    slug: 'entrepreneurship',
    key: 'Entrepreneurship',
    label: 'Entrepreneurship',
    kind: 'Minor',
    description: 'Venture creation, leadership, and product development.',
    requiredCredits: 15,
  },
  {
    slug: 'extracurricular',
    key: 'Extracurricular',
    label: 'Extracurricular',
    kind: 'For fun',
    description: 'Classes I took that count for nothing.',
    requiredCredits: 0,
  },
]

export const SKILLS = [
  'Claude Skills',
  'Leadership',
  'C++',
  'Automation',
  'Database Management Systems',
  'Entrepreneurship',
  'Codex',
  'SQL',
  'Multi-Agent Workflows',
  'Project Management',
  'Claude MCPs',
  'AI-Assisted Development',
  'Computer Organization',
  'Consulting',
  'Power Automate',
  'Data Structures & Algorithms',
  'Artificial Intelligence',
  'Claude Design',
]

export const SONGS: Song[] = [
  {
    title: 'Dance Yrself Clean',
    artist: 'LCD Soundsystem',
    url: 'https://open.spotify.com/track/2cmRpmO04TLaKPzmAzySYZ',
  },
  {
    title: 'Out Getting Ribs',
    artist: 'King Krule',
    url: 'https://open.spotify.com/track/30JUrbIq4PsRjIvDz8freE',
  },
  {
    title: "Surf's Up",
    artist: 'The Beach Boys',
    url: 'https://open.spotify.com/track/60c9YLRW2p9o0Dnc48cZoc',
  },
  {
    title: 'I Know',
    artist: 'Fiona Apple',
    url: 'https://open.spotify.com/track/0uhYgQQ6WX9rCONnum7Fmw',
  },
  {
    title: 'Sound and Vision',
    artist: 'David Bowie',
    url: 'https://open.spotify.com/track/1vP2JEXRsGrFbwOZ0foOQ5',
  },
  {
    title: 'Slomo',
    artist: 'Slowdive',
    url: 'https://open.spotify.com/track/0KYOthr76o5GlmYLEfp9OX',
  },
  {
    title: 'No Quarter',
    artist: 'Led Zeppelin',
    url: 'https://open.spotify.com/track/0GRBFjza23Im7Xb16c9AaK',
  },
  {
    title: 'Lavender Buds',
    artist: 'MF DOOM',
    url: 'https://open.spotify.com/track/5j42r1PmIbM6fZSe11O08C',
  },
]

const SEMESTER_ORDER: Record<Semester, number> = {
  'AP Credit': 0,
  Winter: 1,
  'Spring/Summer': 2,
  Fall: 3,
}

export { courses, posts, projects }

export function discipline(key: Discipline) {
  return DISCIPLINES.find((item) => item.key === key)
}

export function disciplineBySlug(slug: string) {
  return DISCIPLINES.find((item) => item.slug === slug)
}

export function coursesForDiscipline(key: Discipline) {
  return courses.filter((course) => course.disciplines.includes(key))
}

export function projectsForDiscipline(key: Discipline) {
  return projects.filter((project) => project.disciplines.includes(key))
}

export function countFor(key: Discipline) {
  return coursesForDiscipline(key).length
}

export function creditsFor(key: Discipline) {
  return coursesForDiscipline(key).reduce((sum, course) => sum + course.credits, 0)
}

export function totalCredits(list: Course[] = courses) {
  return list.reduce((sum, course) => sum + course.credits, 0)
}

export function semesters(order: 'newest' | 'oldest' = 'newest'): SemesterGroup[] {
  const grouped = new Map<string, SemesterGroup>()

  for (const course of courses) {
    const sortKey = course.year * 10 + SEMESTER_ORDER[course.semester]
    const key = String(sortKey)
    const group = grouped.get(key) ?? {
      label: course.semester === 'AP Credit' ? 'AP Credit' : `${course.semester} ${course.year}`,
      semester: course.semester,
      year: course.year,
      sortKey,
      courses: [],
    }
    group.courses.push(course)
    grouped.set(key, group)
  }

  return [...grouped.values()].sort((a, b) =>
    order === 'oldest' ? a.sortKey - b.sortKey : b.sortKey - a.sortKey
  )
}

export function formatDate(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function formatMonth(iso: string) {
  const [year, month] = iso.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
  })
}
