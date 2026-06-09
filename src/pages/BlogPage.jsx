import { Link } from 'react-router-dom'
import { formatDate, posts } from '@/data/site'

export default function BlogPage() {
  const sorted = [...posts].sort(
    (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.date.localeCompare(a.date)
  )

  return (
    <main id="main-content" className="wrap">
      <header className="page-header">
        <div className="eyebrow">Thoughts &amp; notes</div>
        <h1>Writing</h1>
        <p>Notes on AI workflows, projects, coursework, and other topics.</p>
      </header>

      <div className="writing-list">
        {sorted.map((post) => (
          <Link
            className={`writing-row ${post.videoUrl ? 'has-video' : ''}`}
            key={post.id}
            to={`/writing/${post.id}`}
          >
            <div className="writing-date">
              {post.pinned && <span className="writing-pinned">pinned</span>}
              <span>{formatDate(post.date)}</span>
              {post.videoUrl && post.thumbnail && (
                <div className="writing-thumbnail">
                  <img src={post.thumbnail} alt="" />
                  <span>▶</span>
                </div>
              )}
            </div>
            <div>
              <h2>{post.title}</h2>
              <p>{post.preview || post.subtitle || ''}</p>
              <div className="tag-list">
                {post.tags?.map((tag) => (
                  <span className="tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <span className="writing-arrow">→</span>
          </Link>
        ))}
      </div>
    </main>
  )
}
