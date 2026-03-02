// 历史记录存储服务
// 提供历史记录的持久化存储和管理功能

import { ReadingRecord, ReadingSession, StreakCalculator, HistoryStorageKeys, HistoryConfig } from '../content/types.js';

// 存储服务配置
const StorageConfig = {
  VERSION: '1.0',
  STORAGE_KEY: 'reading-history-service-v1',
  BACKUP_KEY: 'reading-history-backup-v1',
  AUTO_SAVE_INTERVAL: 30000, // 自动保存间隔（毫秒）
  MAX_RETRY_ATTEMPTS: 3 // 最大重试次数
};

// 数据迁移版本映射
const MigrationMap = {
  '1.0': {
    // 版本1.0的迁移逻辑（初始版本）
    migrate: (data) => data
  }
};

class HistoryStorageService {
  constructor() {
    this._data = null;
    this._isInitialized = false;
    this._autoSaveTimer = null;
    this._pendingChanges = false;
    this._retryCount = 0;

    this._initialize();
  }

  // 初始化存储服务
  async _initialize() {
    try {
      this._loadFromStorage();
      this._setupAutoSave();
      this._isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize HistoryStorageService:', error);
      this._handleStorageError(error);
    }
  }

  // 从 localStorage 加载数据
  _loadFromStorage() {
    try {
      const storedData = localStorage.getItem(StorageConfig.STORAGE_KEY);

      if (storedData) {
        const parsedData = JSON.parse(storedData);
        this._data = this._migrateData(parsedData);
      } else {
        this._data = this._createDefaultData();
      }
    } catch (error) {
      console.error('Failed to load history from storage:', error);
      this._data = this._createDefaultData();
    }
  }

  // 数据迁移
  _migrateData(data) {
    const version = data.version || '1.0';

    if (version === StorageConfig.VERSION) {
      return this._parseData(data);
    }

    if (MigrationMap[version]) {
      const migratedData = MigrationMap[version].migrate(data);
      migratedData.version = StorageConfig.VERSION;
      this._saveToStorage(migratedData);
      return this._parseData(migratedData);
    }

    console.warn(`Unknown data version: ${version}, using default data`);
    return this._createDefaultData();
  }

  // 解析数据
  _parseData(data) {
    return {
      version: data.version || StorageConfig.VERSION,
      records: (data.records || []).map(r => ReadingRecord.fromJSON(r)),
      sessions: (data.sessions || []).map(s => ReadingSession.fromJSON(s)),
      stats: {
        totalReadingDays: data.stats?.totalReadingDays || 0,
        totalReadingTime: data.stats?.totalReadingTime || 0,
        averageReadingTime: data.stats?.averageReadingTime || 0,
        currentStreak: data.stats?.currentStreak || 0,
        longestStreak: data.stats?.longestStreak || 0,
        contentCompleted: data.stats?.contentCompleted || 0,
        difficultyDistribution: data.stats?.difficultyDistribution || { easy: 0, medium: 0, hard: 0 },
        feedbackDistribution: data.stats?.feedbackDistribution || { tooEasy: 0, justRight: 0, tooHard: 0 },
        weeklyActivity: data.stats?.weeklyActivity || {},
        monthlyActivity: data.stats?.monthlyActivity || {}
      }
    };
  }

  // 创建默认数据结构
  _createDefaultData() {
    return {
      version: StorageConfig.VERSION,
      records: [],
      sessions: [],
      stats: {
        totalReadingDays: 0,
        totalReadingTime: 0,
        averageReadingTime: 0,
        currentStreak: 0,
        longestStreak: 0,
        contentCompleted: 0,
        difficultyDistribution: { easy: 0, medium: 0, hard: 0 },
        feedbackDistribution: { tooEasy: 0, justRight: 0, tooHard: 0 },
        weeklyActivity: {},
        monthlyActivity: {}
      }
    };
  }

  // 设置自动保存
  _setupAutoSave() {
    this._autoSaveTimer = setInterval(() => {
      if (this._pendingChanges) {
        this.save();
      }
    }, StorageConfig.AUTO_SAVE_INTERVAL);
  }

  // 保存到 localStorage
  _saveToStorage(data = null) {
    try {
      const saveData = data || this._data;
      localStorage.setItem(StorageConfig.STORAGE_KEY, JSON.stringify(saveData));
      this._pendingChanges = false;
      this._retryCount = 0;
      return true;
    } catch (error) {
      console.error('Failed to save history to storage:', error);
      this._handleStorageError(error);
      return false;
    }
  }

  // 处理存储错误
  _handleStorageError(error) {
    if (this._retryCount < StorageConfig.MAX_RETRY_ATTEMPTS) {
      this._retryCount++;
      console.warn(`Retrying save attempt ${this._retryCount}...`);

      setTimeout(() => {
        this._saveToStorage();
      }, 1000 * this._retryCount);
    } else {
      console.error('Max retry attempts reached. History data may be inconsistent.');
    }
  }

  // 标记有未保存的更改
  _markDirty() {
    this._pendingChanges = true;
  }

  // ==================== 记录管理方法 ====================

  // 保存阅读记录
  saveReading(record) {
    if (!record || !(record instanceof ReadingRecord)) {
      throw new Error('Invalid ReadingRecord');
    }

    // 检查是否已存在相同ID的记录
    const existingIndex = this._data.records.findIndex(r => r.id === record.id);

    if (existingIndex !== -1) {
      this._data.records[existingIndex] = record;
    } else {
      this._data.records.push(record);
    }

    this._markDirty();
    this._updateStats();

    return record;
  }

  // 根据ID获取记录
  getReadingById(id) {
    if (!id) return null;

    return this._data.records.find(record => record.id === id) || null;
  }

  // 根据日期获取记录
  getReadingByDate(date) {
    if (!date) return [];

    const targetDate = typeof date === 'string'
      ? date.split('T')[0]
      : date.toISOString().split('T')[0];

    return this._data.records.filter(record =>
      record.getDate() === targetDate
    );
  }

  // 获取所有记录（支持分页）
  getAllReadings(limit = 100, offset = 0) {
    const sortedRecords = [...this._data.records].sort((a, b) =>
      new Date(b.timestamp) - new Date(a.timestamp)
    );

    return sortedRecords.slice(offset, offset + limit);
  }

  // 删除记录
  deleteReading(id) {
    const index = this._data.records.findIndex(record => record.id === id);

    if (index !== -1) {
      const deleted = this._data.records.splice(index, 1)[0];
      this._markDirty();
      this._updateStats();
      return deleted;
    }

    return null;
  }

  // 清空所有记录
  clearAllReadings() {
    const recordCount = this._data.records.length;
    const sessionCount = this._data.sessions.length;

    this._data.records = [];
    this._data.sessions = [];
    this._resetStats();

    this._markDirty();
    return { recordsDeleted: recordCount, sessionsDeleted: sessionCount };
  }

  // ==================== 会话管理方法 ====================

  // 保存阅读会话
  saveSession(session) {
    if (!session || !(session instanceof ReadingSession)) {
      throw new Error('Invalid ReadingSession');
    }

    const existingIndex = this._data.sessions.findIndex(s => s.id === session.id);

    if (existingIndex !== -1) {
      this._data.sessions[existingIndex] = session;
    } else {
      this._data.sessions.push(session);
    }

    this._markDirty();
    this._updateStats();

    return session;
  }

  // 根据ID获取会话
  getSessionById(id) {
    return this._data.sessions.find(session => session.id === id) || null;
  }

  // 根据日期获取会话
  getSessionsByDate(date) {
    if (!date) return [];

    const targetDate = typeof date === 'string'
      ? date.split('T')[0]
      : date.toISOString().split('T')[0];

    return this._data.sessions.filter(session =>
      session.getDate() === targetDate
    );
  }

  // 获取所有会话
  getAllSessions(limit = 100, offset = 0) {
    const sortedSessions = [...this._data.sessions].sort((a, b) =>
      new Date(b.startTime) - new Date(a.startTime)
    );

    return sortedSessions.slice(offset, offset + limit);
  }

  // 删除会话
  deleteSession(id) {
    const index = this._data.sessions.findIndex(session => session.id === id);

    if (index !== -1) {
      const deleted = this._data.sessions.splice(index, 1)[0];
      this._markDirty();
      this._updateStats();
      return deleted;
    }

    return null;
  }

  // ==================== 连续打卡计算方法 ====================

  // 获取当前连续打卡天数
  getCurrentStreak() {
    return StreakCalculator.calculateStreak(this._data.records);
  }

  // 获取最长连续打卡记录
  getLongestStreak() {
    return StreakCalculator.calculateLongestStreak(this._data.records);
  }

  // 获取总阅读天数（去重）
  getTotalDays() {
    const uniqueDates = new Set(this._data.records.map(record => record.getDate()));
    return uniqueDates.size;
  }

  // ==================== 统计数据方法 ====================

  // 获取统计信息
  getStats() {
    return { ...this._data.stats };
  }

  // 更新统计信息
  _updateStats() {
    const records = this._data.records;

    // 基础统计
    const uniqueDates = new Set(records.map(record => record.getDate()));
    const totalReadingTime = records.reduce((sum, record) => sum + record.duration, 0);

    this._data.stats.totalReadingDays = uniqueDates.size;
    this._data.stats.totalReadingTime = totalReadingTime;
    this._data.stats.averageReadingTime = records.length > 0
      ? Math.floor(totalReadingTime / records.length)
      : 0;
    this._data.stats.contentCompleted = records.length;

    // 难度分布
    this._data.stats.difficultyDistribution = { easy: 0, medium: 0, hard: 0 };
    records.forEach(record => {
      if (record.difficulty === 'easy') {
        this._data.stats.difficultyDistribution.easy++;
      } else if (record.difficulty === 'medium') {
        this._data.stats.difficultyDistribution.medium++;
      } else if (record.difficulty === 'hard') {
        this._data.stats.difficultyDistribution.hard++;
      }
    });

    // 反馈分布
    this._data.stats.feedbackDistribution = { tooEasy: 0, justRight: 0, tooHard: 0 };
    records.forEach(record => {
      if (record.feedback === 'too-easy') {
        this._data.stats.feedbackDistribution.tooEasy++;
      } else if (record.feedback === 'just-right') {
        this._data.stats.feedbackDistribution.justRight++;
      } else if (record.feedback === 'too-hard') {
        this._data.stats.feedbackDistribution.tooHard++;
      }
    });

    // 连续打卡
    this._data.stats.currentStreak = this.getCurrentStreak();
    this._data.stats.longestStreak = this.getLongestStreak();
  }

  // 重置统计信息
  _resetStats() {
    this._data.stats = {
      totalReadingDays: 0,
      totalReadingTime: 0,
      averageReadingTime: 0,
      currentStreak: 0,
      longestStreak: 0,
      contentCompleted: 0,
      difficultyDistribution: { easy: 0, medium: 0, hard: 0 },
      feedbackDistribution: { tooEasy: 0, justRight: 0, tooHard: 0 },
      weeklyActivity: {},
      monthlyActivity: {}
    };
  }

  // ==================== 数据备份与恢复 ====================

  // 手动保存到存储
  save() {
    return this._saveToStorage();
  }

  // 创建备份
  createBackup() {
    try {
      const backupData = JSON.stringify(this._data);
      localStorage.setItem(StorageConfig.BACKUP_KEY, backupData);
      return true;
    } catch (error) {
      console.error('Failed to create backup:', error);
      return false;
    }
  }

  // 从备份恢复
  restoreFromBackup() {
    try {
      const backupData = localStorage.getItem(StorageConfig.BACKUP_KEY);

      if (backupData) {
        const parsedData = JSON.parse(backupData);
        this._data = this._parseData(parsedData);
        this._saveToStorage();
        return true;
      }

      return false;
    } catch (error) {
      console.error('Failed to restore from backup:', error);
      return false;
    }
  }

  // 导出数据为 JSON
  exportData() {
    return JSON.stringify(this._data, null, 2);
  }

  // 导出数据为 Markdown
  exportMarkdown() {
    let markdown = '# 每日英语晨读记录\n\n';
    markdown += `**导出时间:** ${new Date().toLocaleString()}\n`;
    markdown += `**总阅读天数:** ${this._data.stats.totalReadingDays}\n`;
    markdown += `**当前连续打卡:** ${this._data.stats.currentStreak} 天\n`;
    markdown += `**最长连续打卡:** ${this._data.stats.longestStreak} 天\n\n`;

    if (this._data.records.length > 0) {
      markdown += '## 阅读记录\n\n';

      this._data.records.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).forEach((record, index) => {
        const date = new Date(record.timestamp).toLocaleDateString('zh-CN');
        const difficultyMap = { easy: '简单', medium: '中等', hard: '困难' };
        const feedbackMap = { 'too-easy': '太简单', 'just-right': '刚好', 'too-hard': '太难' };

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

  // 导入数据
  importData(jsonData) {
    try {
      const importedData = JSON.parse(jsonData);
      const migratedData = this._migrateData(importedData);

      this._data = migratedData;
      this._saveToStorage();
      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }

  // ==================== 清理方法 ====================

  // 清理旧记录（根据配置）
  cleanUpOldRecords() {
    if (!HistoryConfig.AUTO_CLEANUP_ENABLED) {
      return { deletedRecords: 0, deletedSessions: 0 };
    }

    const now = new Date();
    const maxAgeInDays = HistoryConfig.MAX_RECORDS / 365; // 简化计算

    let deletedRecords = 0;
    let deletedSessions = 0;

    // 清理超过最大记录数的旧记录
    if (this._data.records.length > HistoryConfig.MAX_RECORDS) {
      const recordsToDelete = this._data.records.length - HistoryConfig.MAX_RECORDS;
      const sortedRecords = [...this._data.records].sort((a, b) =>
        new Date(a.timestamp) - new Date(b.timestamp)
      );

      this._data.records = sortedRecords.slice(recordsToDelete);
      deletedRecords = recordsToDelete;
    }

    // 清理超过最大会话数的旧会话
    if (this._data.sessions.length > HistoryConfig.MAX_SESSIONS) {
      const sessionsToDelete = this._data.sessions.length - HistoryConfig.MAX_SESSIONS;
      const sortedSessions = [...this._data.sessions].sort((a, b) =>
        new Date(a.startTime) - new Date(b.startTime)
      );

      this._data.sessions = sortedSessions.slice(sessionsToDelete);
      deletedSessions = sessionsToDelete;
    }

    if (deletedRecords > 0 || deletedSessions > 0) {
      this._markDirty();
      this._updateStats();
    }

    return { deletedRecords, deletedSessions };
  }

  // ==================== 检查与验证 ====================

  // 验证记录数据完整性
  validateRecords() {
    const invalidRecords = [];

    this._data.records.forEach((record, index) => {
      try {
        // 检查必需字段
        if (!record.id || !record.timestamp || !record.contentType) {
          invalidRecords.push(index);
          return;
        }

        // 检查难度值是否有效
        const validDifficulties = ['easy', 'medium', 'hard'];
        if (!validDifficulties.includes(record.difficulty)) {
          invalidRecords.push(index);
          return;
        }

        // 检查反馈值是否有效
        const validFeedbacks = ['too-easy', 'just-right', 'too-hard', null];
        if (!validFeedbacks.includes(record.feedback)) {
          invalidRecords.push(index);
          return;
        }

        // 检查持续时间是否为正数
        if (record.duration < 0) {
          invalidRecords.push(index);
          return;
        }

        // 检查时间戳格式是否有效
        const timestamp = new Date(record.timestamp);
        if (isNaN(timestamp.getTime())) {
          invalidRecords.push(index);
        }
      } catch (error) {
        invalidRecords.push(index);
      }
    });

    return invalidRecords;
  }

  // 修复无效记录
  fixInvalidRecords() {
    const invalidIndices = this.validateRecords();

    invalidIndices.forEach((index, offset) => {
      this._data.records.splice(index - offset, 1);
    });

    if (invalidIndices.length > 0) {
      this._markDirty();
      this._updateStats();
    }

    return invalidIndices.length;
  }

  // 验证会话数据完整性
  validateSessions() {
    const invalidSessions = [];

    this._data.sessions.forEach((session, index) => {
      try {
        if (!session.id || !session.startTime) {
          invalidSessions.push(index);
        }
      } catch (error) {
        invalidSessions.push(index);
      }
    });

    return invalidSessions;
  }

  // 修复无效会话
  fixInvalidSessions() {
    const invalidIndices = this.validateSessions();

    invalidIndices.forEach((index, offset) => {
      this._data.sessions.splice(index - offset, 1);
    });

    if (invalidIndices.length > 0) {
      this._markDirty();
      this._updateStats();
    }

    return invalidIndices.length;
  }

  // 验证整个数据结构
  validateData() {
    const errors = [];

    // 验证记录
    const invalidRecords = this.validateRecords();
    if (invalidRecords.length > 0) {
      errors.push(`发现 ${invalidRecords.length} 条无效记录`);
    }

    // 验证会话
    const invalidSessions = this.validateSessions();
    if (invalidSessions.length > 0) {
      errors.push(`发现 ${invalidSessions.length} 条无效会话`);
    }

    // 验证统计数据
    if (!this._data.stats || typeof this._data.stats.totalReadingDays !== 'number') {
      errors.push('统计数据格式无效');
    }

    return errors;
  }

  // 修复所有无效数据
  fixAllInvalidData() {
    const recordCount = this.fixInvalidRecords();
    const sessionCount = this.fixInvalidSessions();

    // 验证并修复统计数据
    if (!this._data.stats) {
      this._data.stats = this._createDefaultData().stats;
      this._markDirty();
    }

    return { recordCount, sessionCount };
  }

  // ==================== 调试方法 ====================

  // 获取内部数据快照（调试用）
  getDebugData() {
    return {
      version: StorageConfig.VERSION,
      recordsCount: this._data.records.length,
      sessionsCount: this._data.sessions.length,
      pendingChanges: this._pendingChanges,
      stats: this._data.stats,
      storageSize: JSON.stringify(this._data).length
    };
  }

  // 打印调试信息
  printDebugInfo() {
    const debugData = this.getDebugData();
    console.log('=== HistoryStorageService Debug Info ===');
    console.log(`Version: ${debugData.version}`);
    console.log(`Records: ${debugData.recordsCount}`);
    console.log(`Sessions: ${debugData.sessionsCount}`);
    console.log(`Pending Changes: ${debugData.pendingChanges}`);
    console.log(`Storage Size: ${Math.round(debugData.storageSize / 1024)} KB`);
    console.log('Stats:', debugData.stats);
  }
}

// 创建单例实例
const instance = new HistoryStorageService();

// 导出单例
export default instance;

// 导出类（供测试使用）
export { HistoryStorageService, StorageConfig };
