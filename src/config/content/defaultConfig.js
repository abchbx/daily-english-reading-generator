// 内容生成引擎默认配置
// 提供内容生成的默认参数和设置

import { DifficultyLevel, ContentType, ContentModule, GenerationConfig } from '../../services/content/types';

// 难度级别配置
export const difficultyLevels = {
  [DifficultyLevel.EASY]: {
    name: '简单',
    description: '适合英语初学者，词汇量少，句子结构简单',
    wordCountRange: { min: 300, max: 500 },
    sentenceCountRange: { min: 2, max: 3 },
    vocabularyCountRange: { min: 3, max: 6 },
    readabilityScore: 'beginner',
    features: {
      simpleSentences: true,
      commonVocabulary: true,
      shortParagraphs: true,
      basicGrammar: true
    }
  },
  [DifficultyLevel.MEDIUM]: {
    name: '中等',
    description: '适合有基础的英语学习者，词汇适中，句子结构稍复杂',
    wordCountRange: { min: 500, max: 800 },
    sentenceCountRange: { min: 3, max: 5 },
    vocabularyCountRange: { min: 5, max: 10 },
    readabilityScore: 'intermediate',
    features: {
      variedSentenceStructure: true,
      expandedVocabulary: true,
      moderateParagraphLength: true,
      intermediateGrammar: true
    }
  },
  [DifficultyLevel.HARD]: {
    name: '困难',
    description: '适合高级英语学习者，词汇量大，句子结构复杂',
    wordCountRange: { min: 800, max: 1200 },
    sentenceCountRange: { min: 4, max: 6 },
    vocabularyCountRange: { min: 8, max: 15 },
    readabilityScore: 'advanced',
    features: {
      complexSentences: true,
      advancedVocabulary: true,
      longParagraphs: true,
      complexGrammar: true,
      idiomaticExpressions: true
    }
  }
};

// 默认内容模块配置
export const defaultModules = {
  [ContentModule.VOCABULARY]: {
    enabled: true,
    name: '词汇练习',
    description: '包含重点词汇的解释、例句和发音',
    priority: 1,
    difficulty: {
      [DifficultyLevel.EASY]: { count: 3, type: 'common' },
      [DifficultyLevel.MEDIUM]: { count: 5, type: 'intermediate' },
      [DifficultyLevel.HARD]: { count: 8, type: 'advanced' }
    }
  },
  [ContentModule.SENTENCE]: {
    enabled: true,
    name: '句子练习',
    description: '包含重点语法和结构的典型例句',
    priority: 2,
    difficulty: {
      [DifficultyLevel.EASY]: { count: 2, complexity: 'simple' },
      [DifficultyLevel.MEDIUM]: { count: 3, complexity: 'moderate' },
      [DifficultyLevel.HARD]: { count: 4, complexity: 'complex' }
    }
  },
  [ContentModule.ARTICLE]: {
    enabled: true,
    name: '文章阅读',
    description: '完整的文章，包含主题内容和阅读理解',
    priority: 3,
    difficulty: {
      [DifficultyLevel.EASY]: { length: 'short', complexity: 'simple' },
      [DifficultyLevel.MEDIUM]: { length: 'medium', complexity: 'moderate' },
      [DifficultyLevel.HARD]: { length: 'long', complexity: 'complex' }
    }
  },
  [ContentModule.DIALOGUE]: {
    enabled: false,
    name: '对话练习',
    description: '日常对话场景的练习内容',
    priority: 4,
    difficulty: {
      [DifficultyLevel.EASY]: { topic: 'daily', turns: 3 },
      [DifficultyLevel.MEDIUM]: { topic: 'work', turns: 4 },
      [DifficultyLevel.HARD]: { topic: 'academic', turns: 5 }
    }
  },
  [ContentModule.QUOTE]: {
    enabled: true,
    name: '名言佳句',
    description: '包含名人名言和经典句子',
    priority: 5,
    difficulty: {
      [DifficultyLevel.EASY]: { type: 'simple' },
      [DifficultyLevel.MEDIUM]: { type: 'thoughtful' },
      [DifficultyLevel.HARD]: { type: 'philosophical' }
    }
  },
  [ContentModule.PRONUNCIATION]: {
    enabled: true,
    name: '发音练习',
    description: '包含重点词汇和句子的发音指导',
    priority: 6,
    difficulty: {
      [DifficultyLevel.EASY]: { focus: 'basic' },
      [DifficultyLevel.MEDIUM]: { focus: 'intermediate' },
      [DifficultyLevel.HARD]: { focus: 'advanced' }
    }
  },
  [ContentModule.EXERCISE]: {
    enabled: false,
    name: '练习题',
    description: '包含阅读理解和词汇练习的题目',
    priority: 7,
    difficulty: {
      [DifficultyLevel.EASY]: { type: 'multiple-choice', count: 3 },
      [DifficultyLevel.MEDIUM]: { type: 'multiple-choice', count: 4 },
      [DifficultyLevel.HARD]: { type: 'mixed', count: 5 }
    }
  }
};

// 默认内容类型配置
export const defaultContentTypes = [
  ContentType.ARTICLE,
  ContentType.SENTENCE,
  ContentType.VOCABULARY,
  ContentType.QUOTE
];

// 默认生成配置
export const defaultGenerationConfig = new GenerationConfig({
  difficulty: DifficultyLevel.MEDIUM,
  modules: Object.keys(defaultModules).reduce((acc, module) => {
    acc[module] = defaultModules[module].enabled;
    return acc;
  }, {}),
  contentTypes: defaultContentTypes,
  wordCountRange: { min: 500, max: 800 },
  sentenceCountRange: { min: 3, max: 5 },
  vocabularyCountRange: { min: 5, max: 10 },
  includeTranslation: true,
  includeExplanation: true,
  topic: '',
  style: 'neutral'
});

// 主题配置
export const topics = [
  { id: 'daily-life', name: '日常生活', difficulty: DifficultyLevel.EASY },
  { id: 'work', name: '工作职场', difficulty: DifficultyLevel.MEDIUM },
  { id: 'education', name: '教育学习', difficulty: DifficultyLevel.MEDIUM },
  { id: 'technology', name: '科技发展', difficulty: DifficultyLevel.HARD },
  { id: 'culture', name: '文化艺术', difficulty: DifficultyLevel.MEDIUM },
  { id: 'health', name: '健康生活', difficulty: DifficultyLevel.EASY },
  { id: 'environment', name: '环境保护', difficulty: DifficultyLevel.MEDIUM },
  { id: 'travel', name: '旅游出行', difficulty: DifficultyLevel.EASY },
  { id: 'business', name: '商业经济', difficulty: DifficultyLevel.HARD },
  { id: 'entertainment', name: '娱乐休闲', difficulty: DifficultyLevel.EASY }
];

// 风格配置
export const styles = [
  { id: 'neutral', name: '中立', description: '客观中立的写作风格' },
  { id: 'formal', name: '正式', description: '正式的学术或商务风格' },
  { id: 'informal', name: '非正式', description: '口语化的非正式风格' },
  { id: 'academic', name: '学术', description: '严谨的学术写作风格' }
];

// 语言配置
export const languageConfig = {
  sourceLanguage: 'English',
  targetLanguage: 'Chinese',
  supportedLanguages: ['English', 'Chinese', 'Spanish', 'French'],
  translationEnabled: true,
  pronunciationEnabled: true
};

// 缓存配置
export const cacheConfig = {
  enabled: true,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7天
  maxSize: 100, // 最多缓存100个生成结果
  cleanupInterval: 24 * 60 * 60 * 1000 // 24小时清理一次
};

// API 配置
export const apiConfig = {
  timeout: 30000, // 30秒超时
  retryCount: 2, // 重试次数
  retryDelay: 1000, // 重试延迟
  endpoint: '/api/generate',
  mockEnabled: false // 是否启用模拟数据
};

// 导出所有配置
export {
  difficultyLevels,
  defaultModules,
  defaultContentTypes,
  defaultGenerationConfig,
  topics,
  styles,
  languageConfig,
  cacheConfig,
  apiConfig
};
