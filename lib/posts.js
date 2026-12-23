import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const postsDirectory = path.join(process.cwd(), 'content/posts');

export function getPostSlugs() {
  if (!fs.existsSync(postsDirectory)) return [];
  return fs.readdirSync(postsDirectory).filter(f => f.endsWith('.md'));
}

export function getAllPosts() {
  return getPostSlugs().map(slug => {
    const raw = fs.readFileSync(path.join(postsDirectory, slug), 'utf8');
    const { data, content } = matter(raw);
    return {
      slug: slug.replace(/\.md$/, ''),
      title: data.title || slug,
      date: data.date instanceof Date
        ? data.date.toISOString().slice(0, 10)
        : String(data.date || ''),
      excerpt: data.excerpt || content.slice(0, 120).replace(/\n/g, ' '),
      tags: data.tags || [],
      source: data.source || 'original',
      url: data.url || ''
    };
  }).sort((a, b) => new Date(b.date) - new Date(a.date));
}

export function getPostBySlug(slug) {
  const raw = fs.readFileSync(path.join(postsDirectory, slug + '.md'), 'utf8');
  const { data, content } = matter(raw);
  const date = data.date instanceof Date
    ? data.date.toISOString().slice(0, 10)
    : String(data.date || '');
  return { slug, ...data, date, content };
}
