import React, { useState, useEffect } from 'react';
import Navigation from './Navigation';
import './Layout.css';

function Layout({ children }) {
  const [theme, setTheme] = useState('light');
  const [isMobile, setIsMobile] = useState(false);

  // 检测是否为移动端
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 主题切换
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <div className={`app-container ${theme}`}>
      {/* 顶部导航栏（桌面端） */}
      {!isMobile && (
        <header className="top-header">
          <div className="header-content">
            <h1 className="app-title">每日英语晨读</h1>
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label="切换主题"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>
        </header>
      )}

      <div className="main-container">
        {/* 侧边导航（桌面端） */}
        {!isMobile && <Navigation />}

        {/* 主内容区 */}
        <main className="content-area">
          {/* 移动端顶部栏 */}
          {isMobile && (
            <div className="mobile-top-bar">
              <button
                className="theme-toggle mobile-theme-toggle"
                onClick={toggleTheme}
                aria-label="切换主题"
              >
                {theme === 'light' ? '🌙' : '☀️'}
              </button>
              <h1 className="app-title mobile-title">每日英语晨读</h1>
            </div>
          )}

          {children}
        </main>
      </div>

      {/* 底部导航（移动端） */}
      {isMobile && <Navigation />}

      {/* 页脚 */}
      <footer className="app-footer">
        <p>© 2024 每日英语晨读 - 让学习更简单</p>
      </footer>
    </div>
  );
}

export default Layout;
