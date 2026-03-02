import React from 'react';
import { useReadingHistory } from '../../hooks/useReadingHistory';

const StreakDisplay = () => {
  const { stats } = useReadingHistory();

  return (
    <div className="streak-display">
      <div className="streak-card">
        <div className="streak-icon">🔥</div>
        <div className="streak-info">
          <div className="streak-label">当前连续打卡</div>
          <div className="streak-value">{stats.currentStreak}</div>
          <div className="streak-unit">天</div>
        </div>
      </div>

      <div className="streak-card">
        <div className="streak-icon">🏆</div>
        <div className="streak-info">
          <div className="streak-label">最长连续打卡</div>
          <div className="streak-value">{stats.longestStreak}</div>
          <div className="streak-unit">天</div>
        </div>
      </div>

      <div className="streak-card">
        <div className="streak-icon">📚</div>
        <div className="streak-info">
          <div className="streak-label">总阅读天数</div>
          <div className="streak-value">{stats.totalDays}</div>
          <div className="streak-unit">天</div>
        </div>
      </div>

      <style jsx>{`
        .streak-display {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }

        .streak-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 12px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          transition: transform 0.2s ease;
        }

        .streak-card:hover {
          transform: translateY(-2px);
        }

        .streak-icon {
          font-size: 32px;
        }

        .streak-info {
          flex: 1;
        }

        .streak-label {
          color: rgba(255, 255, 255, 0.9);
          font-size: 14px;
          margin-bottom: 4px;
        }

        .streak-value {
          color: white;
          font-size: 28px;
          font-weight: bold;
        }

        .streak-unit {
          color: rgba(255, 255, 255, 0.8);
          font-size: 14px;
        }

        @media (max-width: 768px) {
          .streak-display {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default StreakDisplay;
