import type { Discipline } from '@/types'

export interface Project {
  id: string
  title: string
  tagline: string
  description: string
  details?: string
  /** Prominent note shown at the top of the detail page (e.g. a status update). */
  update?: string
  tags: string[]
  disciplines: Discipline[]
  status: 'active' | 'paused' | 'discontinued'
  startDate: string
  images?: { src: string; caption?: string }[]
  link?: string
  repo?: string
  resources?: { label: string; url: string }[]
  pinned?: boolean
  linkCaveats?: string
}

export const projects: Project[] = [
  {
    id: 'resume-bot',
    title: 'Resume Tailorer',
    tagline:
      'A multi-agent pipeline that rewrites a resume for a job description and renders a one-page PDF.',
    description:
      'A Python resume-tailoring system built around five specialized agents, a shared Pydantic state object, and a deterministic PDF renderer.',
    details:
      'The Analyzer extracts priorities from a job description. The Mapper rewrites and reorders resume content while preserving factual claims. The Pruner compresses the draft to one page. The Critic checks factual drift, numbers, proper nouns, and keyword coverage. A non-LLM Formatter renders the final PDF with ReportLab. Python checks handle project retention, number parity, malformed output, duplicate projects, and page count.',
    update:
      "Discontinued — the latest Claude update can do this well enough on its own that maintaining a dedicated multi-agent pipeline isn't worth it. Leaving it up as a record of the approach.",
    tags: ['Python', 'Multi-Agent Workflow', 'Pydantic', 'ReportLab', 'Claude API'],
    disciplines: ['CS', 'CogSci', 'Entrepreneurship'],
    status: 'discontinued',
    startDate: '2026-03',
    repo: 'https://github.com/Domross3/job-bot-claude',
    link: 'https://resumeforge-lmgr.onrender.com/',
    linkCaveats:
      "The app expects a specific master-resume format, may cold-start slowly on Render's free tier, and only runs while API credits are available.",
    resources: [
      {
        label: 'Master Resume (AI-generated)',
        url: 'https://drive.google.com/file/d/1IR1iDrWcm-cBlvdL-KogVUy9LH43mu0M/view?usp=sharing',
      },
      {
        label: 'Sample Tailored Resume',
        url: 'https://drive.google.com/file/d/1Y92DirU1rd3Fo8O3KG8yghDj9PjJ3_FF/view?usp=sharing',
      },
      {
        label: 'Sample Job Description',
        url: 'https://drive.google.com/file/d/1cttnJhfZgZ96ubZAYfFXZZhgF8XqK4C4/view?usp=sharing',
      },
    ],
  },
  {
    id: 'aspera',
    title: 'Aspera',
    tagline:
      'A three-surface app that correlates habits with focus, energy, and task completion.',
    description:
      'Aspera uses Claude to compare inputs such as sleep, caffeine, workouts, and music with outputs such as focus, energy, and completed tasks. A React Native app, Next.js dashboard and API, and Chrome extension share one Supabase backend.',
    details:
      'Built at the CBC Hackathon with AI agents used to scaffold the mobile, web, API, and extension surfaces. Claude generates cross-source insights with confidence levels, identifies keystone habits, and supports a breathing and reappraisal flow. API keys remain behind a server-side proxy. The stack includes React Native, Expo, Next.js 15, React 19, the Anthropic SDK, Supabase, Chrome Manifest V3, EAS, and TestFlight.',
    tags: [
      'Claude API',
      'Multi-Agent Workflow',
      'React Native',
      'Next.js',
      'Chrome Extension',
      'Supabase',
    ],
    disciplines: ['CS', 'CogSci', 'Entrepreneurship'],
    status: 'active',
    startDate: '2026-03',
    repo: 'https://github.com/Domross3/aspera',
    linkCaveats:
      'The mobile app runs through Expo or TestFlight. AI features require a Claude API key; otherwise the app uses mock data.',
  },
  {
    id: 'education-portfolio',
    title: 'This Website',
    tagline:
      'An education portfolio with a course timeline, project pages, and natural-language site search.',
    description:
      'A React and Vite site for coursework, discipline pages, projects, writing, and a natural-language search interface.',
    details:
      'The search runs on structured site content. It matches questions to projects, disciplines, and courses, then returns an answer with links to the source pages.',
    tags: ['React', 'Vite', 'Tailwind', 'React Router'],
    disciplines: ['CS'],
    status: 'active',
    startDate: '2026-03',
  },
  {
    id: 'solstove',
    title: 'SolStove',
    tagline: 'A clean-cooking venture focused on alternatives to open wood fires.',
    description:
      'A venture developing clean-cooking alternatives for communities that cook over open wood fires. I served as finance lead and helped secure $5,500 in University of Michigan grant funding.',
    details: 'The project is paused while I work on other projects and coursework.',
    tags: ['Finance', 'Grant Writing', 'Impact'],
    disciplines: ['Business', 'Entrepreneurship'],
    status: 'paused',
    startDate: '2025-01',
    resources: [
      {
        label: 'LinkedIn post from Impact Studio',
        url: 'https://www.linkedin.com/posts/1-in-3-people-globally-cook-over-open-fires-share-7402428748479791105-mSht',
      },
      {
        label: 'Entrepreneurial Leadership Program',
        url: 'https://cfe.umich.edu/launch/entrepreneurial-leadership-program/',
      },
    ],
    images: [
      {
        src: '/projects/solstove-1.png',
        caption:
          'Last day of the Entrepreneurial Leadership Program with professor Grace Hsia Haberl',
      },
      {
        src: '/projects/solstove-2.png',
        caption: 'Team visit to BCG',
      },
      {
        src: '/projects/solstove-3.png',
        caption: 'Presenting the venture to BCG consultants',
      },
      {
        src: '/projects/solstove-4.png',
        caption: 'SolStove team during a recorded class session',
      },
    ],
  },
]
