import { Navigate, Route, Routes } from 'react-router-dom'
import SiteLayout from '@/components/layout/SiteLayout'
import Landing from '@/pages/Landing'
import TimelinePage from '@/pages/TimelinePage'
import ProjectsPage from '@/pages/ProjectsPage'
import ProjectDetailPage from '@/pages/ProjectDetailPage'
import DisciplinesPage from '@/pages/DisciplinesPage'
import DisciplinePage from '@/pages/DisciplinePage'
import BlogPage from '@/pages/BlogPage'
import BlogPostPage from '@/pages/BlogPostPage'

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/timeline" element={<TimelinePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectDetailPage />} />
        <Route path="/disciplines" element={<DisciplinesPage />} />
        <Route path="/disciplines/:slug" element={<DisciplinePage />} />
        <Route path="/writing" element={<BlogPage />} />
        <Route path="/writing/:id" element={<BlogPostPage />} />

        <Route path="/discipline/:slug" element={<LegacyDisciplineRedirect />} />
        <Route path="/blog" element={<Navigate to="/writing" replace />} />
        <Route path="/blog/:id" element={<LegacyWritingRedirect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

function LegacyDisciplineRedirect() {
  const slug = window.location.pathname.split('/').pop()
  return <Navigate to={`/disciplines/${slug}`} replace />
}

function LegacyWritingRedirect() {
  const id = window.location.pathname.split('/').pop()
  return <Navigate to={`/writing/${id}`} replace />
}
