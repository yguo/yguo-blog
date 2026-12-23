import Link from 'next/link';
import { getPostSlugs, getPostBySlug } from '../../../lib/posts';
import { remark } from 'remark';
import remarkHtml from 'remark-html';

export async function generateStaticParams() {
  return getPostSlugs().map(slug => ({ slug: slug.replace(/\.md$/, '') }));
}

export async function getPost(slug) {
  const post = getPostBySlug(slug);
  const processed = await remark().use(remarkHtml).process(post.content || '');
  return { ...post, html: processed.toString() };
}

export default async function PostPage({ params }) {
  const post = await getPost(params.slug);
  return (
    <article>
      <Link href="/" className="back-link">← 返回首页</Link>
      <h1>{post.title}</h1>
      <div className="post-meta">
        {post.date}
        {post.source === 'linkedin' && (
          <> · <a href={post.url} target="_blank" style={{ color: 'var(--accent)' }}>原文发布于 LinkedIn ↗</a></>
        )}
      </div>
      <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
      {post.source === 'linkedin' && (
        <p style={{ marginTop: '2rem', color: 'var(--muted)', fontSize: '.85rem' }}>
          本文自动同步自 LinkedIn，最新内容请查看原文。
        </p>
      )}
    </article>
  );
}
