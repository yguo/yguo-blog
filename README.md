# Yguo's Blog

个人博客，Next.js 静态导出 + Vercel 部署。LinkedIn 文章每天自动同步。

## LinkedIn 同步设置（一次性）

1. 注册 [RSS.app](https://rss.app)（免费版够用，每 30 分钟更新一次）
2. 创建 Feed → 输入你的 LinkedIn 主页 URL（如 `https://www.linkedin.com/in/你的id/`）
3. 复制生成的 RSS feed URL
4. 到 GitHub 仓库 → Settings → Secrets and variables → Actions → New secret：
   - Name: `LINKEDIN_RSS_URL`
   - Value: feed URL
5. 之后 GitHub Action 每天北京时间 10:00 自动拉取新文章 → commit → Vercel 自动部署

也可以在仓库 Actions 页面手动点 "Sync LinkedIn Articles" → Run workflow 测试。

## 本地开发

```bash
npm install
npm run dev
```

## 手动同步

```bash
LINKEDIN_RSS_URL=<你的feed> node scripts/sync-linkedin.js
```
