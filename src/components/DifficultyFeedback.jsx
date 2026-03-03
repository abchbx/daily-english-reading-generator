// 难度反馈组件
// 允许用户反馈阅读内容的难度

import React, { useState } from 'react';
import { DifficultyFeedback as DifficultyFeedbackType } from '../services/content/types';

const feedbackConfig = {
  [DifficultyFeedbackType.TOO_EASY]: {
    label: '太简单',
    icon: '😊',
    description: '内容太简单，希望更有挑战性',
    color: '#10b981',
    hoverColor: '#059669'
  },
  [DifficultyFeedbackType.JUST_RIGHT]: {
    label: '刚好',
    icon: '😄',
    description: '难度刚刚好，非常合适',
    color: '#3b82f6',
    hoverColor: '#2563eb'
  },
  [DifficultyFeedbackType.TOO_HARD]: {
    label: '太难',
    icon: '😓',
    description: '内容太难，希望简单一些',
    color: '#ef4444',
    hoverColor: '#dc2626'
  }
};

export function DifficultyFeedback({
  onTooEasy,
  onJustRight,
  onTooHard,
  disabled = false,
  submitted = false,
  size = 'medium'
}) {
  const [hoveredFeedback, setHoveredFeedback] = useState(null);

  const handleFeedbackClick = (feedback) => {
    if (disabled || submitted) return;

    switch (feedback) {
      case DifficultyFeedbackType.TOO_EASY:
        if (onTooEasy) onTooEasy();
        break;
      case DifficultyFeedbackType.JUST_RIGHT:
        if (onJustRight) onJustRight();
        break;
      case DifficultyFeedbackType.TOO_HARD:
        if (onTooHard) onTooHard();
        break;
    }
  };

  const buttonSize = {
    small: { padding: '0.5rem 1rem', fontSize: '0.875rem' },
    medium: { padding: '0.75rem 1.5rem', fontSize: '1rem' },
    large: { padding: '1rem 2rem', fontSize: '1.125rem' }
  };

  const iconSize = {
    small: '1.25rem',
    medium: '1.75rem',
    large: '2.25rem'
  };

  if (submitted) {
    return (
      <div
        className="difficulty-feedback-submitted"
        style={{
          textAlign: 'center',
          padding: '1.5rem',
          backgroundColor: '#d1fae5',
          borderRadius: '0.75rem',
          border: '1px solid #6ee7b7'
        }}
      >
        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>✓</div>
        <div
          style={{
            color: '#059669',
            fontWeight: 600,
            fontSize: '1rem'
          }}
        >
          感谢您的反馈！
        </div>
        <div
          style={{
            color: '#047857',
            fontSize: '0.875rem',
            marginTop: '0.25rem'
          }}
        >
          下次内容会根据您的反馈自动调整难度
        </div>
      </div>
    );
  }

  return (
    <div className="difficulty-feedback">
      <div
        className="difficulty-feedback-title"
        style={{
          textAlign: 'center',
          marginBottom: '1rem',
          fontSize: '0.875rem',
          color: '#4b5563'
        }}
      >
        这篇内容的难度如何？
      </div>
      <div
        className="difficulty-feedback-buttons"
        style={{
          display: 'flex',
          gap: '0.75rem',
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}
      >
        {Object.entries(feedbackConfig).map(([feedback, config]) => (
          <button
            key={feedback}
            type="button"
            className={`difficulty-feedback-button difficulty-feedback-${feedback}`}
            disabled={disabled}
            onClick={() => handleFeedbackClick(feedback)}
            onMouseEnter={() => setHoveredFeedback(feedback)}
            onMouseLeave={() => setHoveredFeedback(null)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: buttonSize[size].padding,
              fontSize: buttonSize[size].fontSize,
              borderRadius: '0.75rem',
              border: hoveredFeedback === feedback
                ? `2px solid ${config.color}`
                : '2px solid #e5e7eb',
              backgroundColor: hoveredFeedback === feedback
                ? `${config.color}15`
                : '#ffffff',
              color: config.color,
              cursor: disabled ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s ease',
              opacity: disabled ? 0.5 : 1,
              minWidth: '100px'
            }}
          >
            <span
              className="difficulty-feedback-icon"
              style={{
                fontSize: iconSize[size],
                marginBottom: '0.25rem',
                lineHeight: 1
              }}
            >
              {config.icon}
            </span>
            <span
              className="difficulty-feedback-label"
              style={{
                fontWeight: 600
              }}
            >
              {config.label}
            </span>
          </button>
        ))}
      </div>
      {hoveredFeedback && (
        <div
          className="difficulty-feedback-description"
          style={{
            textAlign: 'center',
            marginTop: '0.75rem',
            fontSize: '0.75rem',
            color: '#6b7280'
          }}
        >
          {feedbackConfig[hoveredFeedback].description}
        </div>
      )}
    </div>
  );
}

export default DifficultyFeedback;
