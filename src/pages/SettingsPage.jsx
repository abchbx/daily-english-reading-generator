import React, { useState, useEffect } from 'react';

const SettingsPage = () => {
  const [settings, setSettings] = useState({
    contentModules: {
      vocabulary: true,
      grammar: true,
      translation: true,
      exercises: true
    },
    difficulty: 'medium',
    theme: 'auto'
  });

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      const parsedSettings = JSON.parse(savedSettings);
      setSettings(parsedSettings);
      // 应用保存的主题
      applyTheme(parsedSettings.theme);
    }
  }, []);

  // Save settings to localStorage
  const saveSettings = () => {
    localStorage.setItem('appSettings', JSON.stringify(settings));
    alert('设置已保存');
  };

  // Reset settings to default
  const resetSettings = () => {
    const defaultSettings = {
      contentModules: {
        vocabulary: true,
        grammar: true,
        translation: true,
        exercises: true
      },
      difficulty: 'medium',
      theme: 'auto'
    };
    setSettings(defaultSettings);
    localStorage.setItem('appSettings', JSON.stringify(defaultSettings));
    alert('设置已重置为默认值');
  };

  // Handle content module toggle
  const handleModuleToggle = (module) => {
    setSettings(prev => ({
      ...prev,
      contentModules: {
        ...prev.contentModules,
        [module]: !prev.contentModules[module]
      }
    }));
  };

  // Handle difficulty change
  const handleDifficultyChange = (e) => {
    setSettings(prev => ({
      ...prev,
      difficulty: e.target.value
    }));
  };

  // Handle theme change
  const handleThemeChange = (e) => {
    const newTheme = e.target.value;
    setSettings(prev => ({
      ...prev,
      theme: newTheme
    }));

    // 立即应用主题
    applyTheme(newTheme);
  };

  // 应用主题到文档
  const applyTheme = (theme) => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'dark') {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    } else {
      // 自动主题（跟随系统）
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        root.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else {
        root.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      }
    }
  };

  // Export data function (JSON format)
  const exportData = () => {
    const allData = {
      settings: settings,
      readingHistory: JSON.parse(localStorage.getItem('reading-history-service-v1') || '{"version":"1.0","records":[],"sessions":[],"stats":{"totalReadingDays":0,"totalReadingTime":0,"averageReadingTime":0,"currentStreak":0,"longestStreak":0,"contentCompleted":0,"difficultyDistribution":{"easy":0,"medium":0,"hard":0},"feedbackDistribution":{"tooEasy":0,"justRight":0,"tooHard":0},"weeklyActivity":{},"monthlyActivity":{}}}')
    };
    const dataStr = JSON.stringify(allData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = 'daily-english-reading-data.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Export data function (Markdown format)
  const exportMarkdown = () => {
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

    const dataUri = 'data:text/markdown;charset=utf-8,' + encodeURIComponent(markdown);
    const exportFileDefaultName = 'daily-english-reading-records.md';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Clear data function
  const clearData = () => {
    if (confirm('确定要清空所有数据吗？此操作不可恢复。')) {
      localStorage.removeItem('reading-history-service-v1');
      localStorage.removeItem('appSettings');
      alert('数据已清空');
    }
  };

  return (
    <div className="settings-page">
      <h1>应用设置</h1>

      <div className="settings-section">
        <h2>内容配置</h2>
        <div className="settings-form">
          <div className="form-group">
            <label>内容模块</label>
            <div className="checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={settings.contentModules.vocabulary}
                  onChange={() => handleModuleToggle('vocabulary')}
                />
                词汇表
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={settings.contentModules.grammar}
                  onChange={() => handleModuleToggle('grammar')}
                />
                语法解析
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={settings.contentModules.translation}
                  onChange={() => handleModuleToggle('translation')}
                />
                中文翻译
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={settings.contentModules.exercises}
                  onChange={() => handleModuleToggle('exercises')}
                />
                练习题目
              </label>
            </div>
          </div>

          <div className="form-group">
            <label>难度偏好</label>
            <select
              value={settings.difficulty}
              onChange={handleDifficultyChange}
            >
              <option value="easy">简单</option>
              <option value="medium">中等</option>
              <option value="hard">困难</option>
            </select>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h2>主题设置</h2>
        <div className="settings-form">
          <div className="form-group">
            <label>界面主题</label>
            <select
              value={settings.theme}
              onChange={handleThemeChange}
            >
              <option value="light">浅色主题</option>
              <option value="dark">深色主题</option>
              <option value="auto">自动（跟随系统）</option>
            </select>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h2>数据管理</h2>
        <div className="settings-form">
          <div className="form-group">
            <button type="button" className="btn-primary" onClick={exportData}>
              导出 JSON
            </button>
            <button type="button" className="btn-primary" onClick={exportMarkdown}>
              导出 Markdown
            </button>
            <button type="button" className="btn-danger" onClick={clearData}>
              清空数据
            </button>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h2>反馈与支持</h2>
        <div className="settings-form">
          <div className="form-group">
            <label>反馈渠道</label>
            <p>如果您在使用过程中遇到问题或有任何建议，欢迎通过以下方式反馈：</p>
            <div className="feedback-channels">
              <a
                href="https://github.com/yourusername/daily-english-reading-generator/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                提交反馈 (GitHub Issues)
              </a>
              <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#666' }}>
                反馈时请选择合适的问题模板：
                <br />• Bug 报告 - 报告应用程序的错误
                <br />• 功能建议 - 提出新功能或改进建议
                <br />• 使用帮助 - 寻求使用方法的帮助
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-form">
          <div className="form-group">
            <button type="button" className="btn-primary" onClick={saveSettings}>
              保存设置
            </button>
            <button type="button" className="btn-secondary" onClick={resetSettings}>
              重置为默认设置
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
