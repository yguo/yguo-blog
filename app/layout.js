import './globals.css';

export const metadata = {
  title: "Yguo's Blog",
  description: 'Personal blog - thoughts, tech and life',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>
        <header className="site-header">
          <a href="/" className="logo">Yguo's Blog</a>
          <nav>
            <a href="/">首页</a>
            <a href="/about">关于</a>
            <a href="https://www.linkedin.com/in/yguo" target="_blank">LinkedIn</a>
          </nav>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          <p>© {new Date().getFullYear()} Yguo · Powered by Next.js & Vercel</p>
        </footer>
      </body>
    </html>
  );
}
