import React, { useState, useEffect } from 'react';

const ThemeToggle = () => {
  const [isDark, setIsDark] = useState(false);

  // 读取 localStorage 中的主题偏好
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const appSettings = localStorage.getItem('appSettings');

    if (savedTheme) {
      setIsDark(savedTheme === 'dark');
    } else if (appSettings) {
      const parsedSettings = JSON.parse(appSettings);
      if (parsedSettings.theme === 'dark') {
        setIsDark(true);
      } else if (parsedSettings.theme === 'light') {
        setIsDark(false);
      } else {
        // 自动主题（跟随系统）
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setIsDark(prefersDark);
      }
    } else {
      // 默认根据系统主题
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDark(prefersDark);
    }
  }, []);

  // 应用主题到文档
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }

    // 同时更新 appSettings 中的主题设置
    const appSettings = localStorage.getItem('appSettings');
    if (appSettings) {
      const parsedSettings = JSON.parse(appSettings);
      const newTheme = isDark ? 'dark' : 'light';
      if (parsedSettings.theme !== newTheme && parsedSettings.theme !== 'auto') {
        parsedSettings.theme = newTheme;
        localStorage.setItem('appSettings', JSON.stringify(parsedSettings));
      }
    }
  }, [isDark]);

  // 切换主题
  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  return (
    <button
      onClick={toggleTheme}
      className="theme-toggle-btn"
      aria-label={isDark ? '切换到浅色主题' : '切换到深色主题'}
      title={isDark ? '切换到浅色主题' : '切换到深色主题'}
    >
      {isDark ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="5"></circle>
          <line x1="12" y1="1" x2="12" y2="3"></line>
          <line x1="12" y1="21" x2="12" y2="23"></line>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
          <line x1="1" y1="12" x2="3" y2="12"></line>
          <line x1="21" y1="12" x2="23" y2="12"></line>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>
      )}
    </button>
  );
};

export default ThemeToggle;
