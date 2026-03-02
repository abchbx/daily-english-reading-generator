// 内容生成引擎类型定义
// 定义内容生成过程中使用的接口和数据结构

// 难度级别枚举
export const DifficultyLevel = {
  EASY: 'easy',      // 简单 - 适合初学者，词汇量少，句子简单
  MEDIUM: 'medium',  // 中等 - 适合有基础的学习者，词汇适中，句子结构稍复杂
  HARD: 'hard'       // 困难 - 适合高级学习者，词汇量大，句子结构复杂
};

// 难度反馈枚举
export const DifficultyFeedback = {
  TOO_EASY: 'too-easy',  // 太简单
  JUST_RIGHT: 'just-right', // 刚好
  TOO_HARD: 'too-hard'    // 太难
};

// 内容类型枚举
export const ContentType = {
  ARTICLE: 'article',      // 文章 - 完整的段落或短文
  VOCABULARY: 'vocabulary', // 词汇 - 单词和短语
  SENTENCE: 'sentence',    // 句子 - 单个句子
  DIALOGUE: 'dialogue',    // 对话 - 对话形式的内容
  QUOTE: 'quote'           // 名言 - 名人名言
};

// 内容模块配置
export const ContentModule = {
  VOCABULARY: 'vocabulary',    // 词汇模块
  SENTENCE: 'sentence',        // 句子模块
  ARTICLE: 'article',          // 文章模块
  DIALOGUE: 'dialogue',        // 对话模块
  QUOTE: 'quote',              // 名言模块
  PRONUNCIATION: 'pronunciation', // 发音练习模块
  EXERCISE: 'exercise'         // 练习题模块
};

// 内容接口 - 所有内容类型的基础接口
export class Content {
  constructor({
    id,
    type,
    difficulty,
    text,
    translation = '',
    explanation = '',
    source = '',
    tags = []
  }) {
    this.id = id;
    this.type = type;
    this.difficulty = difficulty;
    this.text = text;
    this.translation = translation;
    this.explanation = explanation;
    this.source = source;
    this.tags = tags;
    this.createdAt = new Date().toISOString();
  }
}

// 词汇内容接口
export class VocabularyContent extends Content {
  constructor({
    id,
    difficulty,
    word,
    pronunciation = '',
    definition,
    exampleSentence = '',
    synonyms = [],
    antonyms = [],
    translation = '',
    tags = []
  }) {
    super({
      id,
      type: ContentType.VOCABULARY,
      difficulty,
      text: word,
      translation,
      tags
    });
    this.word = word;
    this.pronunciation = pronunciation;
    this.definition = definition;
    this.exampleSentence = exampleSentence;
    this.synonyms = synonyms;
    this.antonyms = antonyms;
  }
}

// 句子内容接口
export class SentenceContent extends Content {
  constructor({
    id,
    difficulty,
    sentence,
    translation = '',
    grammarPoints = [],
    vocabulary = [],
    tags = []
  }) {
    super({
      id,
      type: ContentType.SENTENCE,
      difficulty,
      text: sentence,
      translation,
      tags
    });
    this.sentence = sentence;
    this.grammarPoints = grammarPoints;
    this.vocabulary = vocabulary;
  }
}

// 文章内容接口
export class ArticleContent extends Content {
  constructor({
    id,
    difficulty,
    title,
    content,
    translation = '',
    vocabulary = [],
    grammarPoints = [],
    tags = []
  }) {
    super({
      id,
      type: ContentType.ARTICLE,
      difficulty,
      text: content,
      translation,
      tags
    });
    this.title = title;
    this.content = content;
    this.vocabulary = vocabulary;
    this.grammarPoints = grammarPoints;
  }
}

// 对话内容接口
export class DialogueContent extends Content {
  constructor({
    id,
    difficulty,
    dialogue,
    translation = '',
    vocabulary = [],
    grammarPoints = [],
    tags = []
  }) {
    super({
      id,
      type: ContentType.DIALOGUE,
      difficulty,
      text: dialogue.map(turn => `${turn.speaker}: ${turn.text}`).join('\n'),
      translation,
      tags
    });
    this.dialogue = dialogue;
    this.vocabulary = vocabulary;
    this.grammarPoints = grammarPoints;
  }
}

// 名言内容接口
export class QuoteContent extends Content {
  constructor({
    id,
    difficulty,
    quote,
    author = '',
    source = '',
    translation = '',
    tags = []
  }) {
    super({
      id,
      type: ContentType.QUOTE,
      difficulty,
      text: quote,
      translation,
      source,
      tags
    });
    this.quote = quote;
    this.author = author;
  }
}

// 难度调整策略枚举
export const AdjustmentStrategy = {
  SIMPLE: 'simple',      // 简单模式 - 仅基于最近一次反馈
  WEIGHTED: 'weighted'   // 高级模式 - 基于反馈历史加权统计
};

// 反馈记录类 - 用于记录用户的难度反馈
export class FeedbackRecord {
  constructor({
    id,
    contentId,          // 关联的内容 ID
    feedback,           // 用户反馈 (DifficultyFeedback)
    difficulty,         // 当时的难度级别
    timestamp = new Date().toISOString(),
    notes = ''
  }) {
    this.id = id;
    this.contentId = contentId;
    this.feedback = feedback;
    this.difficulty = difficulty;
    this.timestamp = timestamp;
    this.notes = notes;
  }

  // 获取反馈的权重（越新权重越高）
  getWeight(currentTime = new Date()) {
    const recordTime = new Date(this.timestamp);
    const ageInHours = (currentTime - recordTime) / (1000 * 60 * 60);

    // 7天内的反馈权重为1，超过30天权重降为0.1
    if (ageInHours <= 24 * 7) return 1.0;
    if (ageInHours <= 24 * 30) return 0.5;
    return 0.1;
  }
}

// 难度状态类 - 用于管理难度状态和调整历史
export class DifficultyState {
  constructor({
    currentDifficulty = DifficultyLevel.MEDIUM,
    feedbackHistory = [],
    adjustmentStrategy = AdjustmentStrategy.SIMPLE,
    lastResetAt = null,
    lastAdjustmentAt = null
  }) {
    this.currentDifficulty = currentDifficulty;
    this.feedbackHistory = feedbackHistory;
    this.adjustmentStrategy = adjustmentStrategy;
    this.lastResetAt = lastResetAt;
    this.lastAdjustmentAt = lastAdjustmentAt;
  }

  // 添加反馈记录
  addFeedback(record) {
    this.feedbackHistory.push(record);
    // 保持历史记录最多50条
    if (this.feedbackHistory.length > 50) {
      this.feedbackHistory = this.feedbackHistory.slice(-50);
    }
  }

  // 获取最近的反馈记录
  getRecentFeedback(limit = 10) {
    return [...this.feedbackHistory]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }

  // 检查是否需要自动重置（超过30天无活动）
  shouldAutoReset(currentTime = new Date()) {
    if (this.feedbackHistory.length === 0) return false;

    const lastFeedback = this.feedbackHistory[this.feedbackHistory.length - 1];
    const daysSinceLastFeedback = (currentTime - new Date(lastFeedback.timestamp)) / (1000 * 60 * 60 * 24);

    return daysSinceLastFeedback > 30;
  }

  // 重置为默认难度
  reset() {
    this.currentDifficulty = DifficultyLevel.MEDIUM;
    this.lastResetAt = new Date().toISOString();
  }

  // 序列化为 JSON
  toJSON() {
    return {
      currentDifficulty: this.currentDifficulty,
      feedbackHistory: this.feedbackHistory.map(r => ({
        id: r.id,
        contentId: r.contentId,
        feedback: r.feedback,
        difficulty: r.difficulty,
        timestamp: r.timestamp,
        notes: r.notes
      })),
      adjustmentStrategy: this.adjustmentStrategy,
      lastResetAt: this.lastResetAt,
      lastAdjustmentAt: this.lastAdjustmentAt
    };
  }

  // 从 JSON 反序列化
  static fromJSON(json) {
    return new DifficultyState({
      currentDifficulty: json.currentDifficulty,
      feedbackHistory: json.feedbackHistory.map(r => new FeedbackRecord(r)),
      adjustmentStrategy: json.adjustmentStrategy,
      lastResetAt: json.lastResetAt,
      lastAdjustmentAt: json.lastAdjustmentAt
    });
  }
}

// 生成配置接口
export class GenerationConfig {
  constructor({
    difficulty = DifficultyLevel.MEDIUM,
    modules = {
      vocabulary: true,
      sentence: true,
      article: true,
      dialogue: false,
      quote: true,
      pronunciation: true,
      exercise: false
    },
    contentTypes = [ContentType.ARTICLE, ContentType.SENTENCE, ContentType.VOCABULARY],
    wordCountRange = { min: 500, max: 800 },
    sentenceCountRange = { min: 3, max: 5 },
    vocabularyCountRange = { min: 5, max: 10 },
    includeTranslation = true,
    includeExplanation = true,
    topic = '',
    style = 'neutral', // neutral, formal, informal, academic
    // 难度调整相关配置
    difficultyAdjustment = {
      enabled: true,
      strategy: AdjustmentStrategy.SIMPLE,
      autoResetDays: 30,
      minDifficulty: DifficultyLevel.EASY,
      maxDifficulty: DifficultyLevel.HARD
    }
  }) {
    this.difficulty = difficulty;
    this.modules = modules;
    this.contentTypes = contentTypes;
    this.wordCountRange = wordCountRange;
    this.sentenceCountRange = sentenceCountRange;
    this.vocabularyCountRange = vocabularyCountRange;
    this.includeTranslation = includeTranslation;
    this.includeExplanation = includeExplanation;
    this.topic = topic;
    this.style = style;
    this.difficultyAdjustment = difficultyAdjustment;
  }

  // 验证配置是否有效
  validate() {
    const errors = [];

    // 验证难度级别
    if (!Object.values(DifficultyLevel).includes(this.difficulty)) {
      errors.push(`无效的难度级别: ${this.difficulty}`);
    }

    // 验证内容类型
    this.contentTypes.forEach(type => {
      if (!Object.values(ContentType).includes(type)) {
        errors.push(`无效的内容类型: ${type}`);
      }
    });

    // 验证字数范围
    if (this.wordCountRange.min < 0 || this.wordCountRange.max <= this.wordCountRange.min) {
      errors.push('无效的字数范围');
    }

    // 验证句子数量范围
    if (this.sentenceCountRange.min < 0 || this.sentenceCountRange.max <= this.sentenceCountRange.min) {
      errors.push('无效的句子数量范围');
    }

    // 验证词汇数量范围
    if (this.vocabularyCountRange.min < 0 || this.vocabularyCountRange.max <= this.vocabularyCountRange.min) {
      errors.push('无效的词汇数量范围');
    }

    // 验证难度调整配置
    if (this.difficultyAdjustment) {
      if (!Object.values(AdjustmentStrategy).includes(this.difficultyAdjustment.strategy)) {
        errors.push(`无效的调整策略: ${this.difficultyAdjustment.strategy}`);
      }
      if (!Object.values(DifficultyLevel).includes(this.difficultyAdjustment.minDifficulty)) {
        errors.push(`无效的最小难度: ${this.difficultyAdjustment.minDifficulty}`);
      }
      if (!Object.values(DifficultyLevel).includes(this.difficultyAdjustment.maxDifficulty)) {
        errors.push(`无效的最大难度: ${this.difficultyAdjustment.maxDifficulty}`);
      }
    }

    return errors;
  }

  // 检查是否包含特定模块
  includesModule(module) {
    return this.modules[module] === true;
  }

  // 检查是否包含特定内容类型
  includesContentType(type) {
    return this.contentTypes.includes(type);
  }
}

// 内容生成请求接口
export class GenerationRequest {
  constructor({
    config = new GenerationConfig(),
    seed = null,
    count = 1
  }) {
    this.config = config;
    this.seed = seed;
    this.count = count;
  }
}

// 内容生成响应接口
export class GenerationResponse {
  constructor({
    id,
    request,
    content = [],
    generatedAt = new Date().toISOString(),
    version = '1.0'
  }) {
    this.id = id;
    this.request = request;
    this.content = content;
    this.generatedAt = generatedAt;
    this.version = version;
  }
}

// 内容源接口
export class ContentSource {
  constructor({
    id,
    name,
    type,
    description,
    url = '',
    isEnabled = true
  }) {
    this.id = id;
    this.name = name;
    this.type = type;
    this.description = description;
    this.url = url;
    this.isEnabled = isEnabled;
  }
}

// 统计信息接口
export class GenerationStats {
  constructor({
    totalGenerated = 0,
    difficultyDistribution = { easy: 0, medium: 0, hard: 0 },
    contentTypeDistribution = {},
    averageGenerationTime = 0
  }) {
    this.totalGenerated = totalGenerated;
    this.difficultyDistribution = difficultyDistribution;
    this.contentTypeDistribution = contentTypeDistribution;
    this.averageGenerationTime = averageGenerationTime;
  }
}

// 导出所有类型
export {
  ContentType,
  ContentModule,
  DifficultyLevel,
  DifficultyFeedback,
  AdjustmentStrategy,
  Content,
  VocabularyContent,
  SentenceContent,
  ArticleContent,
  DialogueContent,
  QuoteContent,
  GenerationConfig,
  GenerationRequest,
  GenerationResponse,
  ContentSource,
  GenerationStats,
  FeedbackRecord,
  DifficultyState
};
