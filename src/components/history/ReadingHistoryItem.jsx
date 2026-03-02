import React, { useState } from 'react';
import DifficultyBadge from '../DifficultyBadge';
import { useReadingHistory } from '../../hooks/useReadingHistory';

const ReadingHistoryItem = ({ record, onClick }) => {
  const { deleteReadingRecord } = useReadingHistory();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const formattedDate = new Date(record.timestamp).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });

  const handleDelete = () => {
    setIsDeleting(true);
    setTimeout(() => {
      deleteReadingRecord(record.id);
    }, 300);
  };

  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="history-item" onClick={onClick}>
      <div className="history-item-header">
        <div className="history-item-date">
          <div className="date-icon">📅</div>
          <span>{formattedDate}</span>
        </div>
        <div className="history-item-actions">
          <button
            className="expand-button"
            onClick={handleToggleExpand}
            title={isExpanded ? '收起' : '展开'}
          >
            {isExpanded ? '▼' : '▶'}
          </button>
          <button
            className="delete-button"
            onClick={handleDelete}
            disabled={isDeleting}
            title="删除"
          >
            🗑️
          </button>
        </div>
      </div>

      <div className="history-item-content">
        <div className="article-info">
          <h3 className="article-title">{record.articleTitle}</h3>
          <div className="article-meta">
            <DifficultyBadge difficulty={record.difficulty} />
            {record.difficultyFeedback && (
              <div className="difficulty-feedback">
                <span className="feedback-label">反馈: </span>
                <span className="feedback-value">
                  {record.difficultyFeedback === 'too-easy' ? '太简单' :
                   record.difficultyFeedback === 'just-right' ? '难度适中' : '太难'}
                </span>
              </div>
            )}
          </div>
        </div>

        {isExpanded && (
          <div className="article-content">
            <div className="content-preview">
              <h4>文章内容预览:</h4>
              <p>{record.articleContent}</p>
            </div>
            {record.feedback && (
              <div className="user-feedback">
                <h4>我的反馈:</h4>
                <p>{record.feedback}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        .history-item {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 12px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
          transition: all 0.2s ease;
        }

        .history-item:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .history-item-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .history-item-date {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #666;
          font-size: 14px;
        }

        .date-icon {
          font-size: 16px;
        }

        .history-item-actions {
          display: flex;
          gap: 8px;
        }

        .expand-button,
        .delete-button {
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 4px;
          transition: background-color 0.2s ease;
          font-size: 16px;
        }

        .expand-button:hover {
          background-color: #f0f0f0;
        }

        .delete-button:hover {
          background-color: #ffebee;
          color: #d32f2f;
        }

        .delete-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .history-item-content {
          border-top: 1px solid #f0f0f0;
          padding-top: 12px;
        }

        .article-info {
          margin-bottom: 12px;
        }

        .article-title {
          font-size: 18px;
          font-weight: 600;
          color: #333;
          margin-bottom: 8px;
          line-height: 1.4;
        }

        .article-meta {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .difficulty-feedback {
          display: flex;
          align-items: center;
          gap: 4px;
          color: #666;
          font-size: 14px;
        }

        .feedback-label {
          color: #999;
        }

        .feedback-value {
          color: #667eea;
          font-weight: 500;
        }

        .article-content {
          margin-top: 12px;
          padding: 12px;
          background: #f8f9fa;
          border-radius: 6px;
          animation: slideDown 0.3s ease;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .content-preview h4,
        .user-feedback h4 {
          font-size: 14px;
          color: #666;
          margin-bottom: 8px;
          font-weight: 600;
        }

        .content-preview p,
        .user-feedback p {
          font-size: 14px;
          color: #555;
          line-height: 1.6;
          margin: 0;
        }

        .user-feedback {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #e0e0e0;
        }

        @media (max-width: 768px) {
          .history-item {
            padding: 12px;
          }

          .article-title {
            font-size: 16px;
          }

          .article-meta {
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
          }
        }
      `}</style>
    </div>
  );
};

export default ReadingHistoryItem;
