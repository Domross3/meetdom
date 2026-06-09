import { Link, useParams } from 'react-router-dom'
import { formatDate, posts } from '@/data/site'

export default function BlogPostPage() {
  const { id } = useParams()
  const post = posts.find((item) => item.id === id)

  if (!post) {
    return (
      <main id="main-content" className="wrap page-not-found">
        <h1>Post not found</h1>
        <Link to="/writing">← all writing</Link>
      </main>
    )
  }

  return (
    <main id="main-content" className="wrap">
      <article className="article">
        <div className="breadcrumbs">
          <Link to="/">home</Link>
          <span>/</span>
          <Link to="/writing">writing</Link>
          <span>/</span>
          <span>{post.title}</span>
        </div>

        <header className="article-header">
          <div className="article-meta">
            <span>{formatDate(post.date)}</span>
            {post.tags?.length > 0 && (
              <>
                <span>·</span>
                <span>{post.tags.join(', ')}</span>
              </>
            )}
          </div>
          <h1>{post.title}</h1>
          {post.subtitle && <p>{post.subtitle}</p>}
          <div className="tag-list">
            {post.tags?.map((tag) => (
              <span className="tag" key={tag}>
                {tag}
              </span>
            ))}
          </div>
        </header>

        {post.videoUrl && (
          <div className="video-wrap">
            <iframe
              src={post.videoUrl}
              title={post.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}

        <div className="article-prose">
          {post.content?.map((block, index) => {
            if (block.type === 'blockquote') {
              return <blockquote key={index}>{block.text}</blockquote>
            }
            if (block.type === 'pullquote') {
              return (
                <div className="article-pullquote" key={index}>
                  {block.text}
                </div>
              )
            }
            return <p key={index}>{block.text}</p>
          })}
        </div>

        <div className="article-back">
          <Link to="/writing">← all writing</Link>
        </div>
      </article>
    </main>
  )
}
