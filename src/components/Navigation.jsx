import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navigation.css';

function Navigation() {
  const location = useLocation();
  const [isAnimating, setIsAnimating] = useState(false);

  const navItems = [
    {
      path: '/',
      name: '今日',
      icon: '📖',
      label: '今日阅读'
    },
    {
      path: '/history',
      name: '历史',
      icon: '📚',
      label: '历史记录'
    },
    {
      path: '/settings',
      name: '设置',
      icon: '⚙️',
      label: '设置'
    }
  ];

  // 添加导航切换动画效果
  useEffect(() => {
    setIsAnimating(true);
    const timer = setTimeout(() => {
      setIsAnimating(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <nav className="nav-container">
      <ul className="nav-list">
        {navItems.map((item) => (
          <li key={item.path} className="nav-item">
            <Link
              to={item.path}
              className={`nav-link ${location.pathname === item.path ? 'active' : ''} ${isAnimating ? 'navigating' : ''}`}
              aria-label={item.label}
              title={item.label}
              onClick={() => setIsAnimating(true)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-text">{item.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Navigation;
