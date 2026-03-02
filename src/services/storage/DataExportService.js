// 数据导出服务
// 提供 JSON 和 Markdown 格式的数据导出功能
class DataExportService {
  // 导出数据为 JSON 格式
  static exportJSON() {
    const settings = JSON.parse(localStorage.getItem('appSettings') || '{"contentModules":{"vocabulary":true,"grammar":true,"translation":true,"exercises":true},"difficulty":"medium","theme":"auto"}}');
    const readingData = JSON.parse(localStorage.getItem('reading-history-service-v1') || '{"version":"1.0","records":[],"sessions":[],"stats":{"totalReadingDays":0,"totalReadingTime":0,"averageReadingTime":0,"currentStreak":0,"longestStreak":0,"contentCompleted":0,"difficultyDistribution":{"easy":0,"medium":0,"hard":0},"feedbackDistribution":{"tooEasy":0,"justRight":0,"tooHard":0},"weeklyActivity":{},"monthlyActivity":{}}}');

    return JSON.stringify({
      settings,
      readingHistory: readingData
    }, null, 2);
  }

  // 导出数据为 Markdown 格式
  static exportMarkdown() {
    const settings = JSON.parse(localStorage.getItem('appSettings') || '{"contentModules":{"vocabulary":true,"grammar":true,"translation":true,"exercises":true},"difficulty":"medium","theme":"auto"}}');
    const readingData = JSON.parse(localStorage.getItem('reading-history-service-v1') || '{"version":"1.0","records":[],"sessions":[],"stats":{"totalReadingDays":0,"totalReadingTime":0,"averageReadingTime":0,"currentStreak":0,"longestStreak":0,"contentCompleted":0,"difficultyDistribution":{"easy":0,"medium":0,"hard":0},"feedbackDistribution":{"tooEasy":0,"justRight":0,"tooHard":0},"weeklyActivity":{},"monthlyActivity":{}}}');

    let markdown = '# 每日英语晨读记录\n\n';
    markdown += `**导出时间:** ${new Date().toLocaleString()}\n`;
    markdown += `**总阅读天数:** ${readingData.stats.totalReadingDays}\n`;
    markdown += `**当前连续打卡:** ${readingData.stats.currentStreak} 天\n`;
    markdown += `**最长连续打卡:** ${readingData.stats.longestStreak} 天\n\n`;

    if (readingData.records.length > 0) {
      markdown += '## 阅读记录\n\n';

      readingData.records.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).forEach((record, index) => {
        const date = new Date(record.timestamp).toLocaleDateString('zh-CN');
        const difficultyMap = { easy: '简单', medium: '中等', hard: '困难' };
        const feedbackMap = { tooEasy: '太简单', justRight: '刚好', tooHard: '太难' };

        markdown += `### ${index + 1}. ${date}\n\n`;
        markdown += `**难度:** ${difficultyMap[record.difficulty] || '未知'}\n`;
        if (record.feedback) {
          markdown += `**反馈:** ${feedbackMap[record.feedback] || '未反馈'}\n`;
        }
        if (record.notes) {
          markdown += `**备注:** ${record.notes}\n`;
        }
        if (record.duration > 0) {
          markdown += `**阅读时长:** ${Math.floor(record.duration / 60)} 分钟\n`;
        }
        markdown += '\n';
      });
    } else {
      markdown += '## 阅读记录\n\n暂无阅读记录。';
    }

    return markdown;
  }

  // 下载导出的文件
  static download(data, filename, type) {
    const blob = new Blob([data], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // 快速导出 JSON 文件
  static quickExportJSON() {
    const data = this.exportJSON();
    this.download(data, 'daily-english-reading-data.json', 'application/json');
  }

  // 快速导出 Markdown 文件
  static quickExportMarkdown() {
    const data = this.exportMarkdown();
    this.download(data, 'daily-english-reading-records.md', 'text/markdown');
  }

  // 获取数据统计信息
  static getExportStats() {
    const readingData = JSON.parse(localStorage.getItem('reading-history-service-v1') || '{"version":"1.0","records":[],"sessions":[],"stats":{"totalReadingDays":0,"totalReadingTime":0,"averageReadingTime":0,"currentStreak":0,"longestStreak":0,"contentCompleted":0,"difficultyDistribution":{"easy":0,"medium":0,"hard":0},"feedbackDistribution":{"tooEasy":0,"justRight":0,"tooHard":0},"weeklyActivity":{},"monthlyActivity":{}}}');

    return {
      recordCount: readingData.records.length,
      sessionCount: readingData.sessions.length,
      totalDays: readingData.stats.totalReadingDays,
      totalReadingTime: readingData.stats.totalReadingTime,
      currentStreak: readingData.stats.currentStreak,
      longestStreak: readingData.stats.longestStreak
    };
  }
}

// 创建单例实例
const instance = new DataExportService();

// 导出单例
export default instance;

// 导出类（供测试使用）
export { DataExportService };
