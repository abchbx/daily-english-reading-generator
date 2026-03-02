// 内容生成引擎类型定义
// 定义内容生成过程中使用的接口和数据结构

// 难度级别枚举
export const DifficultyLevel = {
  EASY: 'easy',      // 简单 - 适合初学者，词汇量少，句子简单
  MEDIUM: 'medium',  // 中等 - 适合有基础的学习者，词汇适中，句子结构稍复杂
  HARD: 'hard'       // 困难 - 适合高级学习者，词汇量大，句子结构复杂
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
    style = 'neutral' // neutral, formal, informal, academic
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
  GenerationStats
};
