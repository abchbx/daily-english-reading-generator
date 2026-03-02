// 难度标识组件
// 显示当前内容的难度级别

import React from 'react';
import { DifficultyLevel } from '../services/content/types';

const difficultyConfig = {
  [DifficultyLevel.EASY]: {
    label: '简单',
    color: '#10b981',
    bgColor: '#d1fae5',
    borderColor: '#6ee7b7',
    description: '适合初学者，词汇简单'
  },
  [DifficultyLevel.MEDIUM]: {
    label: '中等',
    color: '#f59e0b',
    bgColor: '#fef3c7',
    borderColor: '#fcd34d',
    description: '适合有基础的学习者'
  },
  [DifficultyLevel.HARD]: {
    label: '困难',
    color: '#ef4444',
    bgColor: '#fee2e2',
    borderColor: '#fca5a5',
    description: '适合高级学习者'
  }
};

export function DifficultyBadge({ difficulty, showDescription = false, size = 'medium' }) {
  const config = difficultyConfig[difficulty] || difficultyConfig[DifficultyLevel.MEDIUM];

  const sizeClasses = {
    small: 'text-xs px-2 py-0.5',
    medium: 'text-sm px-3 py-1',
    large: 'text-base px-4 py-2'
  };

  return (
    <div className="difficulty-badge-wrapper">
      <span
        className="difficulty-badge"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          fontWeight: 600,
          borderRadius: '9999px',
          border: `1px solid ${config.borderColor}`,
          backgroundColor: config.bgColor,
          color: config.color,
          ...(size === 'small' ? { fontSize: '0.75rem', padding: '0.125rem 0.5rem' } :
            size === 'large' ? { fontSize: '1rem', padding: '0.5rem 1rem' } :
            { fontSize: '0.875rem', padding: '0.25rem 0.75rem' })
        }}
      >
        <span style={{ marginRight: '0.375rem' }}>
          {difficulty === DifficultyLevel.EASY && '★'}
          {difficulty === DifficultyLevel.MEDIUM && '★★'}
          {difficulty === DifficultyLevel.HARD && '★★★'}
        </span>
        {config.label}
      </span>
      {showDescription && (
        <span
          className="difficulty-description"
          style={{
            marginLeft: '0.5rem',
            fontSize: '0.75rem',
            color: '#6b7280'
          }}
        >
          {config.description}
        </span>
      )}
    </div>
  );
}

export default DifficultyBadge;
