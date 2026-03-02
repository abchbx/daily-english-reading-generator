import React, { useState, useEffect } from 'react';
import ReadingHistoryItem from './ReadingHistoryItem';
import { useReadingHistory } from '../../hooks/useReadingHistory';

const ReadingHistoryList = ({ history, onReadingClick }) => {
  const { readingHistory, isLoading, error, loadMoreRecords } = useReadingHistory();
  const [displayedRecords, setDisplayedRecords] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const recordsPerPage = 10;

  useEffect(() => {
    if (readingHistory.length > 0) {
      setDisplayedRecords(readingHistory.slice(0, recordsPerPage));
      setHasMore(readingHistory.length > recordsPerPage);
    }
  }, [readingHistory]);

  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) return;

    setIsLoadingMore(true);
    await loadMoreRecords(recordsPerPage);
    setIsLoadingMore(false);
  };

  if (isLoading && displayedRecords.length === 0) {
    return (
      <div className="history-list loading">
        <div className="loading-spinner">⏳</div>
        <p>加载历史记录...</p>
      </div>
    );
  }

  if (error && displayedRecords.length === 0) {
    return (
      <div className="history-list error">
        <div className="error-icon">⚠️</div>
        <p>加载失败: {error}</p>
      </div>
    );
  }

  if (readingHistory.length === 0) {
    return (
      <div className="history-list empty">
        <div className="empty-icon">📖</div>
        <p>暂无阅读记录</p>
        <p className="empty-subtitle">开始你的第一次英语晨读吧！</p>
      </div>
    );
  }

  return (
    <div className="history-list">
      <div className="history-list-content">
        {displayedRecords.map((record) => (
          <ReadingHistoryItem
            key={record.id}
            record={record}
            onClick={() => onReadingClick && onReadingClick(record.id)}
          />
        ))}
      </div>

      {hasMore && (
        <div className="load-more-container">
          <button
            className="load-more-button"
            onClick={handleLoadMore}
            disabled={isLoadingMore}
          >
            {isLoadingMore ? (
              <span className="loading-text">加载中...</span>
            ) : (
              <span className="load-more-text">加载更多记录</span>
            )}
          </button>
        </div>
      )}

      {!hasMore && displayedRecords.length > 0 && (
        <div className="no-more-records">
          <p>已显示全部 {readingHistory.length} 条记录</p>
        </div>
      )}

      <style jsx>{`
        .history-list {
          min-height: 300px;
          padding: 20px;
        }

        .history-list.loading,
        .history-list.error,
        .history-list.empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 60px 20px;
          color: #666;
        }

        .loading-spinner {
          font-size: 48px;
          margin-bottom: 16px;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .error-icon,
        .empty-icon {
          font-size: 48px;
          margin-bottom: 16px;
        }

        .history-list-content {
          margin-bottom: 24px;
        }

        .load-more-container {
          display: flex;
          justify-content: center;
          padding: 20px;
        }

        .load-more-button {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 12px 32px;
          border-radius: 25px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        }

        .load-more-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
        }

        .load-more-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .loading-text {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .no-more-records {
          text-align: center;
          padding: 20px;
          color: #999;
          font-size: 14px;
        }

        @media (max-width: 768px) {
          .history-list {
            padding: 10px;
          }

          .history-list.loading,
          .history-list.error,
          .history-list.empty {
            padding: 40px 10px;
          }

          .load-more-button {
            padding: 10px 24px;
            font-size: 14px;
          }
        }
      `}</style>
    </div>
  );
};

export default ReadingHistoryList;
