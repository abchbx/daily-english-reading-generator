import React, { useEffect, useState } from 'react';
import { useContentGenerator } from '../hooks/useContentGenerator';
import ContentRenderer from '../components/content/ContentRenderer';
import DifficultyBadge from '../components/DifficultyBadge';
import DifficultyFeedback from '../components/DifficultyFeedback';

const TodayReading = () => {
  const {
    isLoading,
    content,
    error,
    generateQuick,
    getCurrentDifficulty,
    recordTooEasy,
    recordJustRight,
    recordTooHard,
    feedbackSubmitted
  } = useContentGenerator();

  const [hasGenerated, setHasGenerated] = useState(false);

  // 页面加载时自动生成今日内容
  useEffect(() => {
    if (!hasGenerated && !isLoading && !content) {
      setHasGenerated(true);
      const timer = setTimeout(() => {
        generateQuick();
      }, 500); // 延迟500ms让页面先渲染

      return () => clearTimeout(timer);
    }
  }, [hasGenerated, isLoading, content, generateQuick]);

  return (
    <div className="today-reading-page">
      <div className="page-header">
        <h1>今日晨读</h1>
        {!isLoading && content && (
          <DifficultyBadge difficulty={getCurrentDifficulty()} />
        )}
      </div>

      {isLoading && (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>正在生成今日内容...</p>
        </div>
      )}

      {error && (
        <div className="error-state">
          <h3>生成内容失败</h3>
          <p>{error}</p>
          <button onClick={generateQuick}>重新生成</button>
        </div>
      )}

      {!isLoading && !error && content && (
        <>
          <ContentRenderer content={content} />

          <div className="feedback-section">
            <h3>内容难度如何？</h3>
            <DifficultyFeedback
              onTooEasy={recordTooEasy}
              onJustRight={recordJustRight}
              onTooHard={recordTooHard}
              submitted={feedbackSubmitted}
            />
          </div>
        </>
      )}

      {!isLoading && !error && !content && (
        <div className="empty-state">
          <h3>暂无内容</h3>
          <p>点击下方按钮生成今日晨读内容</p>
          <button onClick={generateQuick}>生成今日内容</button>
        </div>
      )}
    </div>
  );
};

export default TodayReading;
