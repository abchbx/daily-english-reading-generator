// 内容来源管理器
// 负责管理和协调不同的内容来源，提供统一的内容生成接口

import { ContentSource, GenerationConfig, GenerationResponse } from './types';
import { aiContentGenerator } from './AIContentGenerator';
import { rongChangContentGenerator } from './RongChangContentGenerator';

class ContentSourceManager {
  constructor() {
    this.sources = new Map();
    this.defaultSourceId = 'rong-chang'; // 更改为 Rong Chang 作为默认来源
    this.fallbackSourceId = 'fallback';

    // 初始化默认内容来源
    this.initializeDefaultSources();
  }

  /**
   * 初始化默认内容来源
   */
  initializeDefaultSources() {
    // AI 生成来源
    const aiSource = new ContentSource({
      id: this.defaultSourceId,
      name: 'AI 内容生成器',
      type: 'ai',
      description: '使用 AI 模型生成个性化的英语学习内容',
      isEnabled: true
    });

    // 备用内容来源
    const fallbackSource = new ContentSource({
      id: this.fallbackSourceId,
      name: '备用内容',
      type: 'fallback',
      description: '当其他来源不可用时提供的备用内容',
      isEnabled: true
    });

    // Rong Chang 内容来源
    const rongChangSource = new ContentSource({
      id: 'rong-chang',
      name: 'Rong Chang 内容',
      type: 'web-scraping',
      description: '从 rong-chang.com 网站抓取每日英语学习内容',
      isEnabled: true
    });

    this.registerSource(aiSource);
    this.registerSource(fallbackSource);
    this.registerSource(rongChangSource);
  }

  /**
   * 注册内容来源
   */
  registerSource(source) {
    if (!(source instanceof ContentSource)) {
      throw new Error('内容来源必须是 ContentSource 实例');
    }

    if (this.sources.has(source.id)) {
      console.warn(`内容来源 ${source.id} 已存在，将被覆盖`);
    }

    this.sources.set(source.id, source);
    console.log(`内容来源 ${source.name} 已注册`);

    return this;
  }

  /**
   * 取消注册内容来源
   */
  unregisterSource(sourceId) {
    if (sourceId === this.defaultSourceId || sourceId === this.fallbackSourceId) {
      console.warn('不能取消注册默认来源或备用来源');
      return false;
    }

    const removed = this.sources.delete(sourceId);
    if (removed) {
      console.log(`内容来源 ${sourceId} 已取消注册`);
    }

    return removed;
  }

  /**
   * 获取所有可用的内容来源
   */
  getSources() {
    return Array.from(this.sources.values()).filter(source => source.isEnabled);
  }

  /**
   * 获取内容来源
   */
  getSource(sourceId) {
    return this.sources.get(sourceId);
  }

  /**
   * 获取默认内容来源
   */
  getDefaultSource() {
    return this.sources.get(this.defaultSourceId);
  }

  /**
   * 获取备用内容来源
   */
  getFallbackSource() {
    return this.sources.get(this.fallbackSourceId);
  }

  /**
   * 启用内容来源
   */
  enableSource(sourceId) {
    const source = this.sources.get(sourceId);
    if (source) {
      source.isEnabled = true;
      console.log(`内容来源 ${source.name} 已启用`);
    }

    return source;
  }

  /**
   * 禁用内容来源
   */
  disableSource(sourceId) {
    if (sourceId === this.defaultSourceId) {
      console.warn('不能禁用默认来源');
      return null;
    }

    const source = this.sources.get(sourceId);
    if (source) {
      source.isEnabled = false;
      console.log(`内容来源 ${source.name} 已禁用`);
    }

    return source;
  }

  /**
   * 设置默认内容来源
   */
  setDefaultSource(sourceId) {
    if (this.sources.has(sourceId) && sourceId !== this.fallbackSourceId) {
      this.defaultSourceId = sourceId;
      console.log(`默认内容来源已设置为 ${this.sources.get(sourceId).name}`);
    }

    return this.getDefaultSource();
  }

  /**
   * 通过指定来源生成内容
   */
  async generateFromSource(sourceId, config = null) {
    const source = this.sources.get(sourceId);

    if (!source || !source.isEnabled) {
      console.warn(`内容来源 ${sourceId} 不可用，将使用备用来源`);
      return this.generateFromSource(this.fallbackSourceId, config);
    }

    try {
      let result;

      switch (source.type) {
        case 'ai':
          result = await this.generateFromAI(config);
          break;

        case 'fallback':
          result = await this.generateFallbackContent(config);
          break;

        case 'api':
          result = await this.generateFromAPI(source, config);
          break;

        case 'local':
          result = await this.generateFromLocal(source, config);
          break;

        case 'web-scraping':
          result = await this.generateFromWebScraping(config);
          break;

        default:
          console.warn(`不支持的内容来源类型: ${source.type}`);
          result = await this.generateFromSource(this.fallbackSourceId, config);
      }

      return result;
    } catch (error) {
      console.error(`从来源 ${sourceId} 生成内容失败:`, error);
      return this.generateFromSource(this.fallbackSourceId, config);
    }
  }

  /**
   * 使用默认来源生成内容
   */
  async generate(config = null) {
    return this.generateFromSource(this.defaultSourceId, config);
  }

  /**
   * 从 AI 来源生成内容
   */
  async generateFromAI(config = null) {
    console.log('使用 AI 生成内容');
    return aiContentGenerator.generate(config);
  }

  /**
   * 从 API 来源生成内容
   */
  async generateFromAPI(source, config = null) {
    console.log(`从 API 来源 ${source.name} 生成内容`);

    try {
      const response = await fetch(source.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ config })
      });

      if (!response.ok) {
        throw new Error(`API 请求失败: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API 内容生成失败:', error);
      throw error;
    }
  }

  /**
   * 从网络抓取来源生成内容
   */
  async generateFromWebScraping(config = null) {
    console.log('使用网络抓取生成内容');
    return rongChangContentGenerator.generate(config);
  }

  /**
   * 从本地来源生成内容
   */
  async generateFromLocal(source, config = null) {
    console.log(`从本地来源 ${source.name} 生成内容`);

    // 这里可以实现从本地文件、数据库等获取内容的逻辑
    // 目前返回备用内容
    return this.generateFallbackContent(config);
  }

  /**
   * 生成备用内容
   */
  async generateFallbackContent(config = null) {
    console.log('使用备用内容');

    const generationConfig = config || {
      difficulty: 'medium',
      modules: {
        vocabulary: true,
        sentence: true,
        article: true,
        dialogue: false,
        quote: true,
        pronunciation: true,
        exercise: false
      },
      contentTypes: ['article', 'sentence', 'vocabulary']
    };

    // 创建简单的备用内容
    const id = `fallback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const content = [];

    // 简单的文章
    content.push({
      id: `${id}_article`,
      type: 'article',
      difficulty: generationConfig.difficulty,
      title: '备用文章',
      content: '这是一个备用的英语学习文章。由于系统暂时不可用，我们为您提供了这篇通用内容。请稍后再试。',
      translation: 'This is a fallback English learning article. Due to temporary system unavailability, we provide this general content for you. Please try again later.',
      vocabulary: [],
      grammarPoints: []
    });

    // 简单的词汇
    content.push({
      id: `${id}_vocab_0`,
      type: 'vocabulary',
      difficulty: generationConfig.difficulty,
      word: 'example',
      pronunciation: '/ɪɡˈzɑːmpl/',
      definition: 'n. 例子，实例',
      exampleSentence: 'This is an example sentence.',
      translation: '例子，实例',
      synonyms: ['instance', 'sample'],
      antonyms: []
    });

    // 简单的句子
    content.push({
      id: `${id}_sentence_0`,
      type: 'sentence',
      difficulty: generationConfig.difficulty,
      sentence: 'Practice makes perfect.',
      translation: '熟能生巧。',
      grammarPoints: ['简单句结构'],
      vocabulary: ['practice', 'perfect']
    });

    return {
      id,
      request: { config: generationConfig },
      content,
      generatedAt: new Date().toISOString(),
      version: '1.0'
    };
  }

  /**
   * 测试内容来源的可用性
   */
  async testSource(sourceId) {
    const source = this.sources.get(sourceId);
    if (!source) {
      return { available: false, message: '内容来源不存在' };
    }

    if (!source.isEnabled) {
      return { available: false, message: '内容来源已禁用' };
    }

    try {
      switch (source.type) {
        case 'ai':
          return { available: true, message: 'AI 内容生成器可用' };

        case 'fallback':
          return { available: true, message: '备用内容可用' };

        case 'api': {
          const response = await fetch(source.url, { method: 'HEAD' });
          return {
            available: response.ok,
            message: response.ok ? 'API 来源可用' : 'API 来源不可用'
          };
        }

        case 'local':
          return { available: true, message: '本地来源可用' };

        default:
          return { available: false, message: '不支持的内容来源类型' };
      }
    } catch (error) {
      return { available: false, message: error.message };
    }
  }

  /**
   * 测试所有内容来源的可用性
   */
  async testAllSources() {
    const results = [];

    for (const source of this.sources.values()) {
      const result = await this.testSource(source.id);
      results.push({
        id: source.id,
        name: source.name,
        ...result
      });
    }

    return results;
  }

  /**
   * 检查内容来源是否支持特定配置
   */
  supportsConfig(sourceId) {
    const source = this.sources.get(sourceId);
    if (!source) {
      return false;
    }

    // 大多数来源支持基本配置
    if (source.type === 'ai' || source.type === 'fallback') {
      return true;
    }

    // 其他类型的来源可能有特定的配置要求
    // 这里可以根据需要扩展
    return true;
  }

  /**
   * 获取内容来源的统计信息
   */
  getSourceStats() {
    return Array.from(this.sources.values()).map(source => ({
      id: source.id,
      name: source.name,
      type: source.type,
      enabled: source.isEnabled,
      description: source.description
    }));
  }

  /**
   * 清理和重置
   */
  clear() {
    this.sources.clear();
    this.initializeDefaultSources();
    console.log('内容来源管理器已重置');
  }
}

// 导出单例实例
const contentSourceManager = new ContentSourceManager();
export { contentSourceManager };
export default ContentSourceManager;
