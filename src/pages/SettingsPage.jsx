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
      setSettings(JSON.parse(savedSettings));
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
    setSettings(prev => ({
      ...prev,
      theme: e.target.value
    }));
  };

  // Export data function
  const exportData = () => {
    const allData = {
      settings: settings,
      readingHistory: JSON.parse(localStorage.getItem('readingHistory') || '[]'),
      userProgress: JSON.parse(localStorage.getItem('userProgress') || '{}')
    };
    const dataStr = JSON.stringify(allData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = 'daily-english-reading-data.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Clear data function
  const clearData = () => {
    if (confirm('确定要清空所有数据吗？此操作不可恢复。')) {
      localStorage.removeItem('readingHistory');
      localStorage.removeItem('userProgress');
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
              导出数据
            </button>
            <button type="button" className="btn-danger" onClick={clearData}>
              清空数据
            </button>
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
