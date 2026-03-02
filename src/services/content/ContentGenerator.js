// 内容生成引擎门面
// 提供统一的内容生成接口，协调各个组件的工作

import { contentSourceManager } from './ContentSourceManager';
import { difficultyAdjuster } from './DifficultyAdjuster';
import { GenerationConfig, GenerationResponse, ContentModule } from './types';
import { defaultGenerationConfig } from '../../config/content/defaultConfig';

class ContentGenerator {
  constructor() {
    this.config = defaultGenerationConfig;
    this.isGenerating = false;
    this.generationHistory = [];
    this.lastGeneratedAt = null;
    this.useAdaptiveDifficulty = true;
  }

  /**
   * 设置生成配置
   */
  setConfig(config) {
    if (config instanceof GenerationConfig) {
      this.config = config;
    } else {
      this.config = new GenerationConfig(config);
    }

    return this;
  }

  /**
   * 获取当前配置
   */
  getConfig() {
    return this.config;
  }

  /**
   * 验证配置
   */
  validateConfig(config = null) {
    const targetConfig = config || this.config;
    return targetConfig.validate();
  }

  /**
   * 主生成方法
   * 生成每日英语晨读内容
   */
  async generateDailyReading(config = null) {
    let generationConfig = config || this.config;

    // 如果启用了自适应难度且没有指定难度，使用调整后的难度
    if (this.useAdaptiveDifficulty && !config) {
      const adaptiveDifficulty = difficultyAdjuster.getCurrentDifficulty();
      if (adaptiveDifficulty !== generationConfig.difficulty) {
        generationConfig = new GenerationConfig({
          ...generationConfig,
          difficulty: adaptiveDifficulty
        });
      }
    }

    // 验证配置
    const configErrors = this.validateConfig(generationConfig);
    if (configErrors.length > 0) {
      console.error('配置验证失败:', configErrors);
      return this.createErrorResponse('配置验证失败', configErrors);
    }

    // 检查是否正在生成
    if (this.isGenerating) {
      return this.createErrorResponse('正在生成内容，请稍候');
    }

    this.isGenerating = true;

    try {
      console.log('开始生成每日英语晨读内容');
      console.log('使用配置:', JSON.stringify(generationConfig, null, 2));

      // 记录生成开始时间
      const startTime = Date.now();

      // 从内容来源管理器获取内容
      const result = await contentSourceManager.generate(generationConfig);

      // 记录生成结束时间
      const endTime = Date.now();
      const generationTime = endTime - startTime;

      // 增强结果
      const enhancedResult = this.enhanceResult(result, generationConfig, generationTime);

      // 添加到历史记录
      this.addToHistory(enhancedResult);

      console.log(`内容生成成功，耗时 ${generationTime}ms`);

      return enhancedResult;
    } catch (error) {
      console.error('内容生成失败:', error);
      return this.createErrorResponse('内容生成失败', error.message);
    } finally {
      this.isGenerating = false;
      this.lastGeneratedAt = new Date();
    }
  }

  /**
   * 增强生成结果
   */
  enhanceResult(result, config, generationTime) {
    // 确保结果包含所有必要的信息
    const enhanced = {
      ...result,
      generationTime,
      version: '1.0',
      config: config
    };

    // 确保内容类型完整性
    if (!enhanced.content) {
      enhanced.content = [];
    }

    // 为内容添加 ID（如果缺失）
    enhanced.content = enhanced.content.map((item, index) => ({
      ...item,
      id: item.id || `item_${Date.now()}_${index}`
    }));

    return enhanced;
  }

  /**
   * 创建错误响应
   */
  createErrorResponse(message, details = null) {
    const id = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    return {
      id,
      success: false,
      message,
      details,
      content: [],
      generatedAt: new Date().toISOString(),
      generationTime: 0
    };
  }

  /**
   * 添加到生成历史
   */
  addToHistory(result) {
    this.generationHistory.unshift(result);

    // 限制历史记录数量
    if (this.generationHistory.length > 50) {
      this.generationHistory = this.generationHistory.slice(0, 50);
    }

    return this.generationHistory.length;
  }

  /**
   * 获取生成历史
   */
  getGenerationHistory() {
    return this.generationHistory;
  }

  /**
   * 获取最后一次生成的内容
   */
  getLastGeneratedContent() {
    return this.generationHistory[0] || null;
  }

  /**
   * 检查是否正在生成
   */
  isGeneratingContent() {
    return this.isGenerating;
  }

  /**
   * 获取最后生成时间
   */
  getLastGeneratedAt() {
    return this.lastGeneratedAt;
  }

  /**
   * 快速生成（使用默认配置）
   */
  async generateQuickReading() {
    console.log('使用默认配置快速生成内容');
    return this.generateDailyReading();
  }

  /**
   * 生成特定难度的内容
   */
  async generateByDifficulty(difficulty) {
    const config = new GenerationConfig({
      ...this.config,
      difficulty
    });

    console.log(`生成 ${difficulty} 难度的内容`);
    return this.generateDailyReading(config);
  }

  /**
   * 生成特定主题的内容
   */
  async generateByTopic(topic) {
    const config = new GenerationConfig({
      ...this.config,
      topic
    });

    console.log(`生成关于 ${topic} 的内容`);
    return this.generateDailyReading(config);
  }

  /**
   * 生成特定内容类型的内容
   */
  async generateByContentType(contentType) {
    const config = new GenerationConfig({
      ...this.config,
      contentTypes: [contentType]
    });

    console.log(`生成 ${contentType} 类型的内容`);
    return this.generateDailyReading(config);
  }

  /**
   * 预生成内容（用于缓存）
   */
  async pregenerateContent(count = 3) {
    const promises = [];

    for (let i = 0; i < count; i++) {
      // 使用不同的配置预生成内容
      const config = new GenerationConfig({
        ...this.config,
        difficulty: i % 3 === 0 ? 'easy' : i % 3 === 1 ? 'medium' : 'hard'
      });

      promises.push(this.generateDailyReading(config));
    }

    const results = await Promise.all(promises);
    console.log(`预生成了 ${results.length} 份内容`);

    return results;
  }

  /**
   * 获取内容来源信息
   */
  getContentSources() {
    return contentSourceManager.getSources();
  }

  /**
   * 获取内容生成统计信息
   */
  getGenerationStats() {
    return {
      totalGenerated: this.generationHistory.length,
      lastGeneratedAt: this.lastGeneratedAt,
      averageGenerationTime: this.generationHistory.reduce((sum, item) => {
        return sum + (item.generationTime || 0);
      }, 0) / (this.generationHistory.length || 1),
      successRate: this.calculateSuccessRate()
    };
  }

  /**
   * 计算成功生成率
   */
  calculateSuccessRate() {
    if (this.generationHistory.length === 0) {
      return 0;
    }

    const successfulGenerations = this.generationHistory.filter(item => item.success !== false);

    return Math.round((successfulGenerations.length / this.generationHistory.length) * 100);
  }

  /**
   * 清理和重置
   */
  clear() {
    this.generationHistory = [];
    this.lastGeneratedAt = null;
    this.isGenerating = false;
    this.config = new GenerationConfig();

    console.log('内容生成器已重置');
  }

  /**
   * 检查内容模块是否可用
   */
  isModuleAvailable(moduleName) {
    return this.config.modules[moduleName];
  }

  /**
   * 检查内容类型是否可用
   */
  isContentTypeAvailable(contentType) {
    return this.config.contentTypes.includes(contentType);
  }

  /**
   * 合并配置
   */
  mergeConfig(newConfig) {
    this.config = new GenerationConfig({
      ...this.config,
      ...newConfig
    });

    return this.config;
  }

  /**
   * 获取支持的难度级别
   */
  getSupportedDifficulties() {
    return ['easy', 'medium', 'hard'];
  }

  /**
   * 获取支持的内容类型
   */
  getSupportedContentTypes() {
    return Object.values(ContentModule);
  }

  /**
   * 获取支持的主题
   */
  getSupportedTopics() {
    return ['daily-life', 'work', 'education', 'technology', 'culture', 'health', 'environment', 'travel', 'business', 'entertainment'];
  }

  // ==================== 难度自适应相关方法 ====================

  /**
   * 启用/禁用自适应难度
   */
  setUseAdaptiveDifficulty(enabled) {
    this.useAdaptiveDifficulty = enabled;
    return this;
  }

  /**
   * 记录难度反馈
   */
  recordDifficultyFeedback(contentId, feedback, notes = '') {
    return difficultyAdjuster.recordFeedback(contentId, feedback, notes);
  }

  /**
   * 获取当前难度
   */
  getCurrentDifficulty() {
    return difficultyAdjuster.getCurrentDifficulty();
  }

  /**
   * 获取难度状态
   */
  getDifficultyState() {
    return difficultyAdjuster.getDifficultyState();
  }

  /**
   * 获取反馈历史
   */
  getDifficultyHistory(limit = 10) {
    return difficultyAdjuster.getFeedbackHistory(limit);
  }

  /**
   * 重置难度状态
   */
  resetDifficultyState() {
    difficultyAdjuster.resetDifficulty();
  }

  /**
   * 设置难度调整策略
   */
  setDifficultyStrategy(strategy) {
    difficultyAdjuster.setStrategy(strategy);
  }

  /**
   * 获取难度调整策略
   */
  getDifficultyStrategy() {
    return difficultyAdjuster.getStrategy();
  }

  /**
   * 添加难度状态变更监听器
   */
  addDifficultyListener(callback) {
    return difficultyAdjuster.addListener(callback);
  }

  /**
   * 获取难度统计信息
   */
  getDifficultyStats() {
    return difficultyAdjuster.getStats();
  }
}

// 导出单例实例
const contentGenerator = new ContentGenerator();
export { contentGenerator };
export default ContentGenerator;
