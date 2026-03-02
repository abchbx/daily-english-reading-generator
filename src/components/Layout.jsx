import React, { useState, useEffect } from 'react';
import Navigation from './Navigation';
import ThemeToggle from './ThemeToggle';
import './Layout.css';

function Layout({ children }) {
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

  return (
    <div className="app-container">
      {/* 顶部导航栏（桌面端） */}
      {!isMobile && (
        <header className="top-header">
          <div className="header-content">
            <h1 className="app-title">每日英语晨读</h1>
            <ThemeToggle />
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
              <ThemeToggle />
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
