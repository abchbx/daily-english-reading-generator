// 难度自适应调整器
// 根据用户反馈动态调整内容难度

import {
  DifficultyLevel,
  DifficultyFeedback,
  AdjustmentStrategy,
  FeedbackRecord,
  DifficultyState
} from './types';

// localStorage 键名
const STORAGE_KEY = 'daily-reading:difficulty-state';

class DifficultyAdjuster {
  constructor() {
    this.state = this.loadState();
    this.listeners = [];
  }

  /**
   * 从 localStorage 加载状态
   */
  loadState() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return DifficultyState.fromJSON(parsed);
      }
    } catch (error) {
      console.warn('加载难度状态失败，使用默认状态:', error);
    }

    return new DifficultyState({
      currentDifficulty: DifficultyLevel.MEDIUM,
      feedbackHistory: [],
      adjustmentStrategy: AdjustmentStrategy.SIMPLE
    });
  }

  /**
   * 保存状态到 localStorage
   */
  saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state.toJSON()));
      this.notifyListeners();
    } catch (error) {
      console.error('保存难度状态失败:', error);
    }
  }

  /**
   * 获取当前难度
   */
  getCurrentDifficulty() {
    // 检查是否需要自动重置
    if (this.state.shouldAutoReset()) {
      console.log('长时间无活动，自动重置难度');
      this.resetDifficulty();
    }

    return this.state.currentDifficulty;
  }

  /**
   * 获取难度状态
   */
  getDifficultyState() {
    return this.state;
  }

  /**
   * 获取反馈历史
   */
  getFeedbackHistory(limit = 10) {
    return this.state.getRecentFeedback(limit);
  }

  /**
   * 记录用户难度反馈
   */
  recordFeedback(contentId, feedback, notes = '') {
    const record = new FeedbackRecord({
      id: `feedback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      contentId,
      feedback,
      difficulty: this.state.currentDifficulty,
      timestamp: new Date().toISOString(),
      notes
    });

    this.state.addFeedback(record);

    // 根据反馈调整难度
    this.adjustDifficulty();

    this.saveState();

    console.log(`记录难度反馈: ${feedback}, 当前难度: ${this.state.currentDifficulty}`);

    return record;
  }

  /**
   * 根据反馈调整难度
   */
  adjustDifficulty() {
    const strategy = this.state.adjustmentStrategy;
    let newDifficulty;

    if (strategy === AdjustmentStrategy.SIMPLE) {
      newDifficulty = this.adjustSimple();
    } else {
      newDifficulty = this.adjustWeighted();
    }

    // 应用边界检查
    newDifficulty = this.applyBounds(newDifficulty);

    if (newDifficulty !== this.state.currentDifficulty) {
      console.log(`难度调整: ${this.state.currentDifficulty} → ${newDifficulty}`);
      this.state.currentDifficulty = newDifficulty;
      this.state.lastAdjustmentAt = new Date().toISOString();
    }
  }

  /**
   * 简单模式调整 - 仅基于最近一次反馈
   */
  adjustSimple() {
    const recentFeedback = this.state.getRecentFeedback(1);

    if (recentFeedback.length === 0) {
      return this.state.currentDifficulty;
    }

    const lastFeedback = recentFeedback[0].feedback;

    return this.adjustBasedOnFeedback(this.state.currentDifficulty, lastFeedback);
  }

  /**
   * 高级模式调整 - 基于反馈历史加权统计
   */
  adjustWeighted() {
    const recentFeedback = this.state.getRecentFeedback(10);

    if (recentFeedback.length === 0) {
      return this.state.currentDifficulty;
    }

    // 计算加权分数
    const currentTime = new Date();
    let tooEasyWeight = 0;
    let tooHardWeight = 0;
    let justRightWeight = 0;
    let totalWeight = 0;

    recentFeedback.forEach(record => {
      const weight = record.getWeight(currentTime);
      totalWeight += weight;

      switch (record.feedback) {
        case DifficultyFeedback.TOO_EASY:
          tooEasyWeight += weight;
          break;
        case DifficultyFeedback.TOO_HARD:
          tooHardWeight += weight;
          break;
        case DifficultyFeedback.JUST_RIGHT:
          justRightWeight += weight;
          break;
      }
    });

    // 如果总权重太小，保持当前难度
    if (totalWeight < 0.5) {
      return this.state.currentDifficulty;
    }

    // 决策：哪类反馈占主导？
    const tooEasyRatio = tooEasyWeight / totalWeight;
    const tooHardRatio = tooHardWeight / totalWeight;
    const justRightRatio = justRightWeight / totalWeight;

    let newDifficulty = this.state.currentDifficulty;

    // 需要超过 60% 的权重才调整
    if (tooEasyRatio > 0.6) {
      newDifficulty = this.getNextDifficulty(this.state.currentDifficulty, 1);
    } else if (tooHardRatio > 0.6) {
      newDifficulty = this.getNextDifficulty(this.state.currentDifficulty, -1);
    }
    // 否则保持当前难度（包括 just_right 主导的情况）

    return newDifficulty;
  }

  /**
   * 根据单次反馈调整难度
   */
  adjustBasedOnFeedback(currentDifficulty, feedback) {
    switch (feedback) {
      case DifficultyFeedback.TOO_EASY:
        return this.getNextDifficulty(currentDifficulty, 1);
      case DifficultyFeedback.TOO_HARD:
        return this.getNextDifficulty(currentDifficulty, -1);
      case DifficultyFeedback.JUST_RIGHT:
      default:
        return currentDifficulty;
    }
  }

  /**
   * 获取下一个难度级别
   */
  getNextDifficulty(currentDifficulty, direction) {
    const levels = [DifficultyLevel.EASY, DifficultyLevel.MEDIUM, DifficultyLevel.HARD];
    const currentIndex = levels.indexOf(currentDifficulty);

    if (currentIndex === -1) {
      return DifficultyLevel.MEDIUM;
    }

    const newIndex = Math.max(0, Math.min(levels.length - 1, currentIndex + direction));
    return levels[newIndex];
  }

  /**
   * 应用难度边界检查
   */
  applyBounds(difficulty) {
    // TODO: 从配置读取 min/max
    const minDifficulty = DifficultyLevel.EASY;
    const maxDifficulty = DifficultyLevel.HARD;

    const levels = [DifficultyLevel.EASY, DifficultyLevel.MEDIUM, DifficultyLevel.HARD];
    const targetIndex = levels.indexOf(difficulty);
    const minIndex = levels.indexOf(minDifficulty);
    const maxIndex = levels.indexOf(maxDifficulty);

    const boundedIndex = Math.max(minIndex, Math.min(maxIndex, targetIndex));
    return levels[boundedIndex];
  }

  /**
   * 重置难度状态
   */
  resetDifficulty() {
    this.state.reset();
    this.saveState();
    console.log('难度已重置为默认值');
  }

  /**
   * 设置调整策略
   */
  setStrategy(strategy) {
    if (Object.values(AdjustmentStrategy).includes(strategy)) {
      this.state.adjustmentStrategy = strategy;
      this.saveState();
    }
  }

  /**
   * 获取调整策略
   */
  getStrategy() {
    return this.state.adjustmentStrategy;
  }

  /**
   * 添加状态变更监听器
   */
  addListener(callback) {
    this.listeners.push(callback);
    return () => this.removeListener(callback);
  }

  /**
   * 移除监听器
   */
  removeListener(callback) {
    this.listeners = this.listeners.filter(l => l !== callback);
  }

  /**
   * 通知所有监听器
   */
  notifyListeners() {
    this.listeners.forEach(callback => callback(this.state));
  }

  /**
   * 清除所有历史数据
   */
  clearAll() {
    localStorage.removeItem(STORAGE_KEY);
    this.state = new DifficultyState({
      currentDifficulty: DifficultyLevel.MEDIUM,
      feedbackHistory: [],
      adjustmentStrategy: AdjustmentStrategy.SIMPLE
    });
    this.notifyListeners();
  }

  /**
   * 获取难度统计信息
   */
  getStats() {
    const history = this.state.feedbackHistory;
    const counts = {
      [DifficultyFeedback.TOO_EASY]: 0,
      [DifficultyFeedback.JUST_RIGHT]: 0,
      [DifficultyFeedback.TOO_HARD]: 0
    };

    history.forEach(record => {
      counts[record.feedback] = (counts[record.feedback] || 0) + 1;
    });

    return {
      currentDifficulty: this.state.currentDifficulty,
      totalFeedbacks: history.length,
      feedbackCounts: counts,
      strategy: this.state.adjustmentStrategy,
      lastFeedbackAt: history.length > 0 ? history[history.length - 1].timestamp : null,
      lastAdjustmentAt: this.state.lastAdjustmentAt
    };
  }
}

// 导出单例实例
const difficultyAdjuster = new DifficultyAdjuster();
export { difficultyAdjuster };
export default DifficultyAdjuster;
