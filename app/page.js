import Link from 'next/link';
import { getAllPosts } from '../lib/posts';

export default function Home() {
  const posts = getAllPosts();
  return (
    <div>
      <h1 style={{ fontSize: '1.8rem', marginBottom: '.5rem' }}>最新文章</h1>
      <p style={{ color: 'var(--muted)', marginBottom: '2rem' }}>共 {posts.length} 篇 · 含 LinkedIn 同步文章</p>
      {posts.length === 0 && <p>还没有文章，等第一篇 LinkedIn 同步过来吧。</p>}
      {posts.map(p => (
        <article key={p.slug} className="post-card">
          <h2><Link href={`/posts/${p.slug}`}>{p.title}</Link></h2>
          <div className="date">
            {p.date} {p.source === 'linkedin' && <span className="tag">LinkedIn 同步</span>}
            {p.tags.map(t => <span key={t} className="tag">{t}</span>)}
          </div>
          <p className="excerpt">{p.excerpt}</p>
        </article>
      ))}
    </div>
  );
}
