/**
 * LinkedIn 文章同步脚本
 * 原理：LinkedIn 没有官方公开 RSS。方案：
 *   1. 用 RSS.app（免费版即可）把你的 LinkedIn 主页转成 RSS feed
 *   2. 把生成的 feed URL 存到 GitHub Secret: LINKEDIN_RSS_URL
 *   3. 本脚本拉取 feed，把每篇文章转成 Markdown 存入 content/posts/
 *   4. GitHub Action 每天定时跑一次，有新文章就自动 commit + push
 *      → Vercel 检测到 push 自动重新部署，博客即更新
 */
const fs = require('fs');
const path = require('path');

const FEED_URL = process.env.LINKEDIN_RSS_URL;
const POSTS_DIR = path.join(__dirname, '..', 'content', 'posts');

function slugify(title, guid) {
  // 用 guid 尾部做唯一标识，标题做可读 slug
  const id = (guid || '').split('/').pop() || (guid || '').slice(-8);
  let t = (title || 'untitled')
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  return `${t || 'post'}-${id.slice(0, 8)}`;
}

function htmlToMarkdown(html) {
  let md = html || '';
  md = md.replace(/<br\s*\/?>/gi, '\n');
  md = md.replace(/<\/p>/gi, '\n\n');
  md = md.replace(/<p[^>]*>/gi, '');
  md = md.replace(/<h([1-6])[^>]*>(.*?)<\/h\1>/gi, (_, l, c) => '\n' + '#'.repeat(+l) + ' ' + c + '\n\n');
  md = md.replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**');
  md = md.replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**');
  md = md.replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*');
  md = md.replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*');
  md = md.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)');
  md = md.replace(/<img[^>]*src="([^"]*)"[^>]*>/gi, '\n![]($1)\n');
  md = md.replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n');
  md = md.replace(/<\/?[uo]l[^>]*>/gi, '\n');
  md = md.replace(/<[^>]+>/g, '');
  md = md.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
  return md.replace(/\n{3,}/g, '\n\n').trim();
}

async function main() {
  if (!fs.existsSync(POSTS_DIR)) fs.mkdirSync(POSTS_DIR, { recursive: true });
  if (!FEED_URL) {
    console.log('⚠️  未设置 LINKEDIN_RSS_URL，跳过同步。');
    console.log('   设置方法见 README.md（RSS.app 生成 LinkedIn feed）。');
    return;
  }

  console.log('📡 拉取 LinkedIn feed...');
  const res = await fetch(FEED_URL);
  if (!res.ok) { console.error('拉取失败:', res.status); process.exit(1); }
  const xml = await res.text();

  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => m[1]);
  // RSS.app 有时用 Atom 格式
  const atomItems = items.length ? items : [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(m => m[1]);

  let added = 0;
  for (const item of atomItems) {
    const title = (item.match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1]?.trim()
      .replace(/<!\[CDATA\[|\]\]>/g, '') || 'LinkedIn 文章';
    const link = ((item.match(/<link[^>]*href="([^"]+)"/) || item.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || '').trim();
    const guid = (item.match(/<guid[^>]*>([\s\S]*?)<\/guid>/) || [])[1]
      || (item.match(/<id>([\s\S]*?)<\/id>/) || [])[1] || link;
    const pubDate = (item.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1]
      || (item.match(/<updated>([\s\S]*?)<\/updated>/) || [])[1] || '';
    const date = pubDate ? new Date(pubDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
    const descRaw = (item.match(/<description[^>]*>([\s\S]*?)<\/description>/) || [])[1]
      || (item.match(/<content[^>]*>([\s\S]*?)<\/content>/) || [])[1] || '';
    const desc = descRaw.replace(/<!\[CDATA\[|\]\]>/g, '');
    const contentHtml = (item.match(/<content:encoded[^>]*>([\s\S]*?)<\/content:encoded>/) || [])[1]?.replace(/<!\[CDATA\[|\]\]>/g, '') || desc;

    const slug = slugify(title, guid || link);
    const file = path.join(POSTS_DIR, slug + '.md');
    if (fs.existsSync(file)) continue; // 已同步过

    const markdown = htmlToMarkdown(contentHtml);
    const excerpt = markdown.replace(/[#*\n]/g, ' ').slice(0, 120).trim();
    const fm = ['---',
      `title: "${title.replace(/"/g, '\\"')}"`,
      `date: ${date}`,
      'tags: [LinkedIn]',
      `excerpt: "${excerpt.replace(/"/g, '\\"')}"`,
      'source: linkedin',
      `url: ${link}`,
      '---', ''].join('\n');
    fs.writeFileSync(file, fm + markdown + '\n');
    console.log('✅ 同步:', title);
    added++;
  }
  console.log(added ? `共同步 ${added} 篇新文章` : '没有新文章');
}

main().catch(e => { console.error(e); process.exit(1); });
