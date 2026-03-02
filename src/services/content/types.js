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

// 历史记录相关常量和配置
export const HistoryStorageKeys = {
  READING_RECORDS: 'reading_records',        // 阅读记录存储键
  READING_SESSIONS: 'reading_sessions',      // 阅读会话存储键
  STREAK_DATA: 'streak_data',                // 连续打卡数据存储键
  PROGRESS_STATS: 'progress_stats'           // 进度统计存储键
};

// 历史记录配置
export const HistoryConfig = {
  MAX_RECORDS: 1000,                         // 最大记录数
  MAX_SESSIONS: 365,                         // 最大会话数（约1年）
  STREAK_EXPIRY_DAYS: 1,                     // 连续打卡过期天数（超过1天未打卡则重置）
  SESSION_DURATION_THRESHOLD: 60,            // 有效会话时长阈值（秒）- 少于60秒不计入
  AUTO_CLEANUP_ENABLED: true                 // 自动清理旧记录
};

// 阅读记录类 - 表示单条晨读记录
export class ReadingRecord {
  constructor({
    id,
    contentId,                                // 关联的内容 ID
    contentType,                              // 内容类型 (ContentType)
    difficulty,                               // 难度级别 (DifficultyLevel)
    duration = 0,                             // 阅读时长（秒）
    feedback = null,                          // 难度反馈 (DifficultyFeedback)
    completed = true,                         // 是否完成
    notes = '',                               // 备注
    timestamp = new Date().toISOString(),
    tags = []                                 // 标签
  }) {
    this.id = id;
    this.contentId = contentId;
    this.contentType = contentType;
    this.difficulty = difficulty;
    this.duration = duration;
    this.feedback = feedback;
    this.completed = completed;
    this.notes = notes;
    this.timestamp = timestamp;
    this.tags = tags;
  }

  // 获取阅读日期（YYYY-MM-DD）
  getDate() {
    return new Date(this.timestamp).toISOString().split('T')[0];
  }

  // 获取阅读时长（格式化）
  getFormattedDuration() {
    const minutes = Math.floor(this.duration / 60);
    const seconds = this.duration % 60;
    return minutes > 0 ? `${minutes}分${seconds}秒` : `${seconds}秒`;
  }

  // 检查记录是否属于有效会话（满足时长要求）
  isValidSession() {
    return this.duration >= HistoryConfig.SESSION_DURATION_THRESHOLD;
  }

  // 序列化为 JSON
  toJSON() {
    return {
      id: this.id,
      contentId: this.contentId,
      contentType: this.contentType,
      difficulty: this.difficulty,
      duration: this.duration,
      feedback: this.feedback,
      completed: this.completed,
      notes: this.notes,
      timestamp: this.timestamp,
      tags: this.tags
    };
  }

  // 从 JSON 反序列化
  static fromJSON(json) {
    return new ReadingRecord(json);
  }
}

// 阅读会话类 - 表示一次完整的晨读会话
export class ReadingSession {
  constructor({
    id,
    records = [],                              // 会话包含的阅读记录
    startTime = new Date().toISOString(),
    endTime = null,
    totalDuration = 0,                        // 会话总时长（秒）
    difficulty = null,                        // 平均难度
    feedbackCount = {
      tooEasy: 0,
      justRight: 0,
      tooHard: 0
    },
    completedRecords = 0,                     // 完成的记录数
    totalRecords = 0,                        // 总记录数
    notes = '',
    tags = []
  }) {
    this.id = id;
    this.records = records;
    this.startTime = startTime;
    this.endTime = endTime;
    this.totalDuration = totalDuration;
    this.difficulty = difficulty;
    this.feedbackCount = feedbackCount;
    this.completedRecords = completedRecords;
    this.totalRecords = totalRecords;
    this.notes = notes;
    this.tags = tags;
  }

  // 添加记录到会话
  addRecord(record) {
    this.records.push(record);
    this.totalRecords = this.records.length;
    this.completedRecords = this.records.filter(r => r.completed).length;
    this.updateStats();
  }

  // 更新会话统计信息
  updateStats() {
    // 计算总时长
    this.totalDuration = this.records.reduce((sum, record) => sum + record.duration, 0);

    // 计算反馈统计
    this.feedbackCount = { tooEasy: 0, justRight: 0, tooHard: 0 };
    this.records.forEach(record => {
      if (record.feedback === DifficultyFeedback.TOO_EASY) {
        this.feedbackCount.tooEasy++;
      } else if (record.feedback === DifficultyFeedback.JUST_RIGHT) {
        this.feedbackCount.justRight++;
      } else if (record.feedback === DifficultyFeedback.TOO_HARD) {
        this.feedbackCount.tooHard++;
      }
    });

    // 计算平均难度
    if (this.records.length > 0) {
      const difficultyWeights = {
        [DifficultyLevel.EASY]: 1,
        [DifficultyLevel.MEDIUM]: 2,
        [DifficultyLevel.HARD]: 3
      };

      const totalWeight = this.records.reduce((sum, record) =>
        sum + difficultyWeights[record.difficulty], 0);

      const averageWeight = totalWeight / this.records.length;

      if (averageWeight < 1.5) {
        this.difficulty = DifficultyLevel.EASY;
      } else if (averageWeight < 2.5) {
        this.difficulty = DifficultyLevel.MEDIUM;
      } else {
        this.difficulty = DifficultyLevel.HARD;
      }
    }
  }

  // 结束会话
  endSession() {
    this.endTime = new Date().toISOString();
    this.updateStats();
  }

  // 获取会话日期（YYYY-MM-DD）
  getDate() {
    return new Date(this.startTime).toISOString().split('T')[0];
  }

  // 获取会话状态
  getStatus() {
    if (!this.endTime) return 'active';
    return this.isValid() ? 'completed' : 'invalid';
  }

  // 检查会话是否有效（满足时长和记录数要求）
  isValid() {
    return this.endTime &&
           this.totalDuration >= HistoryConfig.SESSION_DURATION_THRESHOLD &&
           this.completedRecords > 0;
  }

  // 序列化为 JSON
  toJSON() {
    return {
      id: this.id,
      records: this.records.map(r => r.toJSON()),
      startTime: this.startTime,
      endTime: this.endTime,
      totalDuration: this.totalDuration,
      difficulty: this.difficulty,
      feedbackCount: this.feedbackCount,
      completedRecords: this.completedRecords,
      totalRecords: this.totalRecords,
      notes: this.notes,
      tags: this.tags
    };
  }

  // 从 JSON 反序列化
  static fromJSON(json) {
    return new ReadingSession({
      ...json,
      records: json.records.map(r => ReadingRecord.fromJSON(r))
    });
  }
}

// 连续打卡计算器 - 工具类
export class StreakCalculator {
  // 计算连续打卡天数
  static calculateStreak(records) {
    if (!records || records.length === 0) {
      return 0;
    }

    // 按日期分组记录（去除时间部分）
    const dateMap = new Map();
    records.forEach(record => {
      const date = record.getDate();
      if (!dateMap.has(date)) {
        dateMap.set(date, []);
      }
      dateMap.set(date, [...dateMap.get(date), record]);
    });

    // 转换为排好序的日期数组
    const sortedDates = Array.from(dateMap.keys()).sort();
    const today = new Date().toISOString().split('T')[0];

    let streak = 0;
    let currentDate = new Date(today);

    // 从今天开始向前检查连续打卡
    while (true) {
      const dateStr = currentDate.toISOString().split('T')[0];

      if (dateMap.has(dateStr)) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        // 检查是否有过期的情况
        if (streak > 0) {
          const yesterday = new Date(today);
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split('T')[0];

          // 如果昨天没有打卡，则当前的连续打卡结束
          if (!dateMap.has(yesterdayStr)) {
            break;
          }
        }
        break;
      }
    }

    return streak;
  }

  // 计算最长连续打卡记录
  static calculateLongestStreak(records) {
    if (!records || records.length === 0) {
      return 0;
    }

    const dateMap = new Map();
    records.forEach(record => {
      const date = record.getDate();
      if (!dateMap.has(date)) {
        dateMap.set(date, true);
      }
    });

    const sortedDates = Array.from(dateMap.keys()).sort();
    let longestStreak = 0;
    let currentStreak = 0;
    let previousDate = null;

    for (let i = 0; i < sortedDates.length; i++) {
      const currentDate = new Date(sortedDates[i]);

      if (previousDate) {
        const daysDiff = (currentDate - previousDate) / (1000 * 60 * 60 * 24);

        if (daysDiff === 1) {
          currentStreak++;
        } else if (daysDiff > 1) {
          currentStreak = 1;
        }
      } else {
        currentStreak = 1;
      }

      if (currentStreak > longestStreak) {
        longestStreak = currentStreak;
      }

      previousDate = currentDate;
    }

    return longestStreak;
  }

  // 检查是否有连续打卡过期
  static hasStreakExpired(lastActivityDate) {
    if (!lastActivityDate) return true;

    const lastDate = new Date(lastActivityDate);
    const today = new Date();

    const daysDiff = (today - lastDate) / (1000 * 60 * 60 * 24);

    return daysDiff > HistoryConfig.STREAK_EXPIRY_DAYS;
  }

  // 获取连续打卡的日期范围
  static getStreakDates(records, streakLength) {
    const dates = [];
    const today = new Date();

    for (let i = 0; i < streakLength; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      dates.push(date.toISOString().split('T')[0]);
    }

    return dates;
  }
}

// 进度统计类 - 用于跟踪用户的学习进度
export class ProgressStats {
  constructor({
    totalReadingDays = 0,                     // 总阅读天数
    totalReadingTime = 0,                     // 总阅读时间（秒）
    averageReadingTime = 0,                   // 平均阅读时间（秒）
    currentStreak = 0,                        // 当前连续打卡天数
    longestStreak = 0,                        // 最长连续打卡天数
    contentCompleted = 0,                     // 已完成内容数
    difficultyDistribution = {
      easy: 0,
      medium: 0,
      hard: 0
    },
    feedbackDistribution = {
      tooEasy: 0,
      justRight: 0,
      tooHard: 0
    },
    weeklyActivity = {},                      // 每周活动数据
    monthlyActivity = {}                      // 每月活动数据
  }) {
    this.totalReadingDays = totalReadingDays;
    this.totalReadingTime = totalReadingTime;
    this.averageReadingTime = averageReadingTime;
    this.currentStreak = currentStreak;
    this.longestStreak = longestStreak;
    this.contentCompleted = contentCompleted;
    this.difficultyDistribution = difficultyDistribution;
    this.feedbackDistribution = feedbackDistribution;
    this.weeklyActivity = weeklyActivity;
    this.monthlyActivity = monthlyActivity;
  }

  // 更新统计数据
  updateFromRecords(records) {
    if (!records || records.length === 0) {
      return;
    }

    // 基础统计
    this.totalReadingDays = new Set(records.map(r => r.getDate())).size;
    this.totalReadingTime = records.reduce((sum, r) => sum + r.duration, 0);
    this.averageReadingTime = this.totalReadingTime / records.length;
    this.contentCompleted = records.length;

    // 难度分布
    this.difficultyDistribution = { easy: 0, medium: 0, hard: 0 };
    records.forEach(record => {
      if (record.difficulty === DifficultyLevel.EASY) {
        this.difficultyDistribution.easy++;
      } else if (record.difficulty === DifficultyLevel.MEDIUM) {
        this.difficultyDistribution.medium++;
      } else if (record.difficulty === DifficultyLevel.HARD) {
        this.difficultyDistribution.hard++;
      }
    });

    // 反馈分布
    this.feedbackDistribution = { tooEasy: 0, justRight: 0, tooHard: 0 };
    records.forEach(record => {
      if (record.feedback === DifficultyFeedback.TOO_EASY) {
        this.feedbackDistribution.tooEasy++;
      } else if (record.feedback === DifficultyFeedback.JUST_RIGHT) {
        this.feedbackDistribution.justRight++;
      } else if (record.feedback === DifficultyFeedback.TOO_HARD) {
        this.feedbackDistribution.tooHard++;
      }
    });

    // 连续打卡
    this.currentStreak = StreakCalculator.calculateStreak(records);
    this.longestStreak = StreakCalculator.calculateLongestStreak(records);
  }

  // 序列化为 JSON
  toJSON() {
    return {
      totalReadingDays: this.totalReadingDays,
      totalReadingTime: this.totalReadingTime,
      averageReadingTime: this.averageReadingTime,
      currentStreak: this.currentStreak,
      longestStreak: this.longestStreak,
      contentCompleted: this.contentCompleted,
      difficultyDistribution: this.difficultyDistribution,
      feedbackDistribution: this.feedbackDistribution,
      weeklyActivity: this.weeklyActivity,
      monthlyActivity: this.monthlyActivity
    };
  }

  // 从 JSON 反序列化
  static fromJSON(json) {
    return new ProgressStats(json);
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
