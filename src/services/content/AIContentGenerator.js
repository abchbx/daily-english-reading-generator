// AI 内容生成器服务
// 负责与 AI 模型交互，生成符合要求的英语学习内容

import { defaultGenerationConfig, difficultyLevels, styles, topics } from '../../config/content/defaultConfig';
import {
  ContentType,
  ContentModule,
  DifficultyLevel,
  ArticleContent,
  VocabularyContent,
  SentenceContent,
  DialogueContent,
  QuoteContent,
  GenerationConfig,
  GenerationRequest,
  GenerationResponse
} from './types';

class AIContentGenerator {
  constructor() {
    this.config = defaultGenerationConfig;
    this.apiEndpoint = '/api/generate'; // AI API 端点
    this.defaultHeaders = {
      'Content-Type': 'application/json'
    };
  }

  /**
   * 构建 AI 提示词
   * 根据配置生成符合要求的提示词
   */
  buildPrompt(config) {
    const difficultyConfig = difficultyLevels[config.difficulty];
    const style = styles.find(s => s.id === config.style) || styles[0];

    let prompt = `请生成符合以下要求的英语学习内容：\n\n`;

    // 难度和风格
    prompt += `难度：${difficultyConfig.name}（${difficultyConfig.description}）\n`;
    prompt += `风格：${style.name}（${style.description}）\n`;

    // 主题
    if (config.topic) {
      const topic = topics.find(t => t.id === config.topic);
      prompt += `主题：${topic ? topic.name : config.topic}\n`;
    }

    // 字数和句子数量要求
    prompt += `字数范围：${config.wordCountRange.min}-${config.wordCountRange.max} 字\n`;
    prompt += `句子数量：${config.sentenceCountRange.min}-${config.sentenceCountRange.max} 句\n`;
    prompt += `词汇数量：${config.vocabularyCountRange.min}-${config.vocabularyCountRange.max} 个\n`;

    // 包含内容
    prompt += `\n需要包含的内容：\n`;
    if (config.includeTranslation) {
      prompt += `- 中文翻译\n`;
    }
    if (config.includeExplanation) {
      prompt += `- 详细解释（词汇、语法、文化背景等）\n`;
    }

    // 内容模块
    prompt += `\n内容模块：\n`;
    Object.keys(config.modules).forEach(module => {
      if (config.modules[module]) {
        prompt += `- ${ContentModule[module]}\n`;
      }
    });

    // 内容类型
    prompt += `\n内容类型：\n`;
    config.contentTypes.forEach(type => {
      prompt += `- ${ContentType[type]}\n`;
    });

    // 格式要求
    prompt += `\n请按照以下格式返回 JSON 数据：\n`;
    prompt += `{\n`;
    prompt += `  "content": {\n`;
    prompt += `    "article": { "title": "", "content": "", "translation": "", "vocabulary": [], "grammarPoints": [] },\n`;
    prompt += `    "vocabulary": [{"word": "", "pronunciation": "", "definition": "", "exampleSentence": "", "translation": "", "synonyms": [], "antonyms": []}],\n`;
    prompt += `    "sentences": [{"text": "", "translation": "", "grammarPoints": [], "vocabulary": []}],\n`;
    prompt += `    "dialogue": [{"speaker": "", "text": "", "translation": ""}],\n`;
    prompt += `    "quote": {"text": "", "author": "", "translation": ""}\n`;
    prompt += `  },\n`;
    prompt += `  "metadata": {\n`;
    prompt += `    "difficulty": "",\n`;
    prompt += `    "wordCount": 0,\n`;
    prompt += `    "sentenceCount": 0,\n`;
    prompt += `    "generationTime": 0\n`;
    prompt += `  }\n`;
    prompt += `}`;

    return prompt;
  }

  /**
   * 解析 AI 响应
   * 将 AI 返回的数据解析为内部数据结构
   */
  parseResponse(response, config) {
    try {
      const data = typeof response === 'string' ? JSON.parse(response) : response;

      const content = [];
      const id = `gen_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // 解析文章
      if (data.content.article && config.modules[ContentModule.ARTICLE]) {
        content.push(new ArticleContent({
          id: `${id}_article`,
          difficulty: config.difficulty,
          title: data.content.article.title,
          content: data.content.article.content,
          translation: data.content.article.translation,
          vocabulary: data.content.article.vocabulary || [],
          grammarPoints: data.content.article.grammarPoints || []
        }));
      }

      // 解析词汇
      if (data.content.vocabulary && config.modules[ContentModule.VOCABULARY]) {
        data.content.vocabulary.forEach((vocab, index) => {
          content.push(new VocabularyContent({
            id: `${id}_vocab_${index}`,
            difficulty: config.difficulty,
            word: vocab.word,
            pronunciation: vocab.pronunciation,
            definition: vocab.definition,
            exampleSentence: vocab.exampleSentence,
            translation: vocab.translation,
            synonyms: vocab.synonyms || [],
            antonyms: vocab.antonyms || []
          }));
        });
      }

      // 解析句子
      if (data.content.sentences && config.modules[ContentModule.SENTENCE]) {
        data.content.sentences.forEach((sentence, index) => {
          content.push(new SentenceContent({
            id: `${id}_sentence_${index}`,
            difficulty: config.difficulty,
            sentence: sentence.text,
            translation: sentence.translation,
            grammarPoints: sentence.grammarPoints || [],
            vocabulary: sentence.vocabulary || []
          }));
        });
      }

      // 解析对话
      if (data.content.dialogue && config.modules[ContentModule.DIALOGUE]) {
        content.push(new DialogueContent({
          id: `${id}_dialogue`,
          difficulty: config.difficulty,
          dialogue: data.content.dialogue,
          translation: data.content.dialogue.translation,
          vocabulary: data.content.dialogue.vocabulary || [],
          grammarPoints: data.content.dialogue.grammarPoints || []
        }));
      }

      // 解析名言
      if (data.content.quote && config.modules[ContentModule.QUOTE]) {
        content.push(new QuoteContent({
          id: `${id}_quote`,
          difficulty: config.difficulty,
          quote: data.content.quote.text,
          author: data.content.quote.author,
          translation: data.content.quote.translation
        }));
      }

      return new GenerationResponse({
        id,
        request: new GenerationRequest({ config }),
        content,
        generatedAt: new Date().toISOString(),
        version: '1.0'
      });
    } catch (error) {
      console.error('解析 AI 响应失败:', error);
      return this.createFallbackResponse(config);
    }
  }

  /**
   * 创建备用响应
   * 当 AI 服务不可用或响应解析失败时返回的备用内容
   */
  createFallbackResponse(config) {
    const id = `fallback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const content = [];

    // 生成简单的备用文章
    if (config.modules[ContentModule.ARTICLE]) {
      const fallbackArticle = new ArticleContent({
        id: `${id}_article`,
        difficulty: config.difficulty,
        title: '备用文章',
        content: '这是一个备用的英语学习文章。由于系统暂时不可用，我们为您提供了这篇通用内容。请稍后再试。',
        translation: 'This is a fallback English learning article. Due to temporary system unavailability, we provide this general content for you. Please try again later.',
        vocabulary: [],
        grammarPoints: []
      });
      content.push(fallbackArticle);
    }

    // 生成备用词汇
    if (config.modules[ContentModule.VOCABULARY]) {
      const fallbackVocab = new VocabularyContent({
        id: `${id}_vocab_0`,
        difficulty: config.difficulty,
        word: 'example',
        pronunciation: '/ɪɡˈzɑːmpl/',
        definition: 'n. 例子，实例',
        exampleSentence: 'This is an example sentence.',
        translation: '例子，实例',
        synonyms: ['instance', 'sample'],
        antonyms: []
      });
      content.push(fallbackVocab);
    }

    return new GenerationResponse({
      id,
      request: new GenerationRequest({ config }),
      content,
      generatedAt: new Date().toISOString(),
      version: '1.0'
    });
  }

  /**
   * 主生成方法
   * 处理整个内容生成流程
   */
  async generate(config = null) {
    const generationConfig = config || this.config;

    // 验证配置
    const configErrors = generationConfig.validate();
    if (configErrors.length > 0) {
      console.error('配置验证失败:', configErrors);
      return this.createFallbackResponse(generationConfig);
    }

    try {
      // 构建提示词
      const prompt = this.buildPrompt(generationConfig);

      // 发送请求到 AI 服务
      const response = await this.sendRequest(prompt);

      // 解析响应
      const result = this.parseResponse(response, generationConfig);

      console.log('内容生成成功');
      return result;
    } catch (error) {
      console.error('AI 内容生成失败:', error);
      return this.createFallbackResponse(generationConfig);
    }
  }

  /**
   * 发送请求到 AI API
   */
  async sendRequest(prompt) {
    // 这里应该是真实的 API 请求
    // 目前返回模拟数据
    return this.getMockResponse(prompt);
  }

  /**
   * 获取模拟响应
   * 用于开发和测试阶段
   */
  async getMockResponse(prompt) {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 返回模拟的 AI 响应
    return JSON.stringify({
      content: {
        article: {
          title: "The Importance of Reading",
          content: "Reading is an essential skill that plays a crucial role in our daily lives. It helps us gain knowledge, improve our vocabulary, and enhance our understanding of the world around us. Whether you're reading for pleasure or for academic purposes, regular reading practice can significantly boost your language abilities.",
          translation: "阅读是一项重要的技能，在我们的日常生活中扮演着至关重要的角色。它帮助我们获取知识，提高词汇量，并增强我们对周围世界的理解。无论你是为了娱乐还是学术目的而阅读，定期的阅读练习都能显著提高你的语言能力。",
          vocabulary: [
            { word: "essential", pronunciation: "/ɪˈsenʃl/", definition: "adj. 必要的，本质的", translation: "必要的，本质的" },
            { word: "crucial", pronunciation: "/ˈkruːʃl/", definition: "adj. 至关重要的，关键的", translation: "至关重要的，关键的" },
            { word: "enhance", pronunciation: "/ɪnˈhæns/", definition: "v. 提高，增强", translation: "提高，增强" }
          ],
          grammarPoints: [
            "定语从句的使用",
            "Whether...or... 句式"
          ]
        },
        vocabulary: [
          {
            word: "essential",
            pronunciation: "/ɪˈsenʃl/",
            definition: "adj. 必要的，本质的",
            exampleSentence: "Reading is an essential part of learning.",
            translation: "必要的，本质的",
            synonyms: ["necessary", "vital"],
            antonyms: ["unnecessary"]
          },
          {
            word: "crucial",
            pronunciation: "/ˈkruːʃl/",
            definition: "adj. 至关重要的，关键的",
            exampleSentence: "Practice is crucial for improvement.",
            translation: "至关重要的，关键的",
            synonyms: ["critical", "important"],
            antonyms: ["unimportant"]
          },
          {
            word: "enhance",
            pronunciation: "/ɪnˈhæns/",
            definition: "v. 提高，增强",
            exampleSentence: "Reading can enhance your vocabulary.",
            translation: "提高，增强",
            synonyms: ["improve", "boost"],
            antonyms: ["diminish"]
          }
        ],
        sentences: [
          {
            text: "Reading helps us gain knowledge and improve our vocabulary.",
            translation: "阅读帮助我们获取知识并提高词汇量。",
            grammarPoints: ["并列谓语"],
            vocabulary: ["gain", "vocabulary"]
          },
          {
            text: "Regular reading practice can significantly boost your language abilities.",
            translation: "定期的阅读练习可以显著提高你的语言能力。",
            grammarPoints: ["形容词修饰名词"],
            vocabulary: ["regular", "significantly"]
          }
        ],
        dialogue: [
          { speaker: "Student", text: "How can I improve my English?", translation: "我怎样才能提高英语水平？" },
          { speaker: "Teacher", text: "Regular reading is the best way.", translation: "定期阅读是最好的方法。" },
          { speaker: "Student", text: "What should I read?", translation: "我应该读什么？" },
          { speaker: "Teacher", text: "Start with books you find interesting.", translation: "从你感兴趣的书开始。" }
        ],
        quote: {
          text: "The more that you read, the more things you will know. The more that you learn, the more places you'll go.",
          author: "Dr. Seuss",
          translation: "你读得越多，知道的东西就越多。你学得越多，去的地方就越多。"
        }
      },
      metadata: {
        difficulty: "medium",
        wordCount: 650,
        sentenceCount: 4,
        generationTime: 1500
      }
    });
  }

  /**
   * 更新配置
   */
  updateConfig(newConfig) {
    if (newConfig instanceof GenerationConfig) {
      this.config = newConfig;
    } else {
      this.config = new GenerationConfig(newConfig);
    }
    return this.config;
  }

  /**
   * 获取当前配置
   */
  getConfig() {
    return this.config;
  }

  /**
   * 设置 API 端点
   */
  setApiEndpoint(endpoint) {
    this.apiEndpoint = endpoint;
  }

  /**
   * 获取支持的难度级别
   */
  getSupportedDifficulties() {
    return Object.values(DifficultyLevel);
  }

  /**
   * 获取支持的内容类型
   */
  getSupportedContentTypes() {
    return Object.values(ContentType);
  }

  /**
   * 获取支持的内容模块
   */
  getSupportedModules() {
    return Object.values(ContentModule);
  }
}

// 导出单例实例
const aiContentGenerator = new AIContentGenerator();
export { aiContentGenerator };
export default AIContentGenerator;
