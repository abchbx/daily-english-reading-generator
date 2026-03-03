import React from 'react';
import { useReadingHistory } from '../hooks/useReadingHistory';
import StreakDisplay from '../components/history/StreakDisplay';
import ReadingHistoryList from '../components/history/ReadingHistoryList';

function HistoryPage() {
  const { readings, isLoading, error, getReadingDetail } = useReadingHistory();

  const handleReadingClick = (readingId) => {
    const detail = getReadingDetail(readingId);
    if (detail) {
      // 这里可以添加查看详情的逻辑，比如打开模态框或导航到详情页
      console.log('Reading detail:', detail);
      alert(`查看阅读详情:\n\n标题: ${detail.title}\n难度: ${detail.difficulty}\n日期: ${new Date(detail.date).toLocaleDateString()}\n\n内容预览: ${detail.content.substring(0, 100)}...`);
    }
  };

  return (
    <div className="history-page">
      <h1>阅读历史</h1>

      <StreakDisplay />

      {isLoading && <div className="loading">加载中...</div>}
      {error && <div className="error">错误: {error}</div>}

      {!isLoading && !error && (
        <ReadingHistoryList
          history={readings}
          onReadingClick={handleReadingClick}
        />
      )}

      {!isLoading && !error && readings.length === 0 && (
        <div className="empty-state">
          <p>还没有阅读历史记录</p>
          <p>开始你的第一次英语晨读吧！</p>
        </div>
      )}
    </div>
  );
}

export default HistoryPage;
