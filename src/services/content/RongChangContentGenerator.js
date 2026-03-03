import { ContentType, DifficultyLevel, ArticleContent, VocabularyContent, SentenceContent, GenerationResponse, GenerationConfig } from './types';

// 用于解析 HTML 内容的工具函数
class HtmlParser {
  // 解析文章标题
  static parseTitle(html) {
    const titleMatch = html.match(/<h1[^>]*>(.*?)<\/h1>/);
    if (titleMatch) {
      return this.cleanText(titleMatch[1]);
    }
    // 如果没有 h1，尝试找 h2
    const h2Match = html.match(/<h2[^>]*>(.*?)<\/h2>/);
    if (h2Match) {
      return this.cleanText(h2Match[1]);
    }
    return '每日英语';
  }

  // 解析文章内容
  static parseContent(html) {
    // 尝试找到主要内容区域
    const contentSelectors = [
      // 常见的内容容器类名
      /<div[^>]*class="[^"]*content[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
      /<div[^>]*class="[^"]*main[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
      /<article[^>]*>([\s\S]*?)<\/article>/i,
      // 如果以上都没找到，尝试找到包含大量 p 标签的区域
      /(<p[^>]*>.*?<\/p>(?:\s*<p[^>]*>.*?<\/p>)+)/
    ];

    for (const selector of contentSelectors) {
      const match = html.match(selector);
      if (match) {
        return this.cleanText(match[1]);
      }
    }

    return '无法解析文章内容';
  }

  // 解析词汇表
  static parseVocabulary(html) {
    const vocabulary = [];
    // 尝试找到词汇表区域
    const vocabMatches = html.match(/<div[^>]*class="[^"]*vocab[^"]*"[^>]*>([\s\S]*?)<\/div>/i);

    if (vocabMatches) {
      const vocabHtml = vocabMatches[1];
      const wordMatches = vocabHtml.match(/<li[^>]*>(.*?)<\/li>/g);

      if (wordMatches) {
        wordMatches.forEach(match => {
          const wordMatch = match.match(/<strong>(.*?)<\/strong>|\b(\w+)\b/);
          if (wordMatch) {
            const word = this.cleanText(wordMatch[1] || wordMatch[2]);
            if (word.length > 2 && word.length < 20) {
              vocabulary.push({
                word,
                pronunciation: '',
                definition: '',
                exampleSentence: '',
                translation: '',
                synonyms: [],
                antonyms: []
              });
            }
          }
        });
      }
    }

    // 如果没有找到词汇表，返回一些默认词汇
    if (vocabulary.length === 0) {
      vocabulary.push({
        word: 'example',
        pronunciation: '/ɪɡˈzɑːmpl/',
        definition: 'n. 例子，实例',
        exampleSentence: 'This is an example sentence.',
        translation: '例子，实例',
        synonyms: ['instance', 'sample'],
        antonyms: []
      });
    }

    return vocabulary.slice(0, 10); // 限制最多返回10个词汇
  }

  // 解析句子
  static parseSentences(html) {
    const sentences = [];
    const pMatches = html.match(/<p[^>]*>(.*?)<\/p>/g);

    if (pMatches) {
      pMatches.forEach(p => {
        const pText = this.cleanText(p);
        if (pText.length > 20 && pText.length < 200) {
          // 尝试找到完整的句子
          const sentenceMatches = pText.match(/[^\.!\?]+[\.!\?]+/g);
          if (sentenceMatches) {
            sentences.push(...sentenceMatches.map(s => this.cleanText(s.trim())));
          }
        }
      });
    }

    // 限制最多返回5个句子
    return sentences.slice(0, 5);
  }

  // 清理文本
  static cleanText(text) {
    return text
      .replace(/<[^>]+>/g, '') // 去除HTML标签
      .replace(/&nbsp;/g, ' ') // 替换空格实体
      .replace(/&amp;/g, '&') // 替换&实体
      .replace(/&lt;/g, '<') // 替换<实体
      .replace(/&gt;/g, '>') // 替换>实体
      .replace(/\s+/g, ' ') // 合并多个空格
      .trim();
  }
}

class RongChangContentGenerator {
  constructor() {
    this.levels = ['level1', 'level2', 'level3'];
    this.baseUrl = 'https://www.rong-chang.com/easy/';
  }

  // 获取每日内容的 URL
  getDailyUrl() {
    const day = new Date().getDate();
    const level = this.levels[day % this.levels.length];
    return `${this.baseUrl}${level}/`;
  }

  // 从 Rong Chang 获取内容
  async fetchContent() {
    const url = this.getDailyUrl();

    try {
      console.log('正在从 Rong Chang 抓取内容:', url);

      // 使用 CORS 代理来解决跨域问题
      const proxyUrl = 'https://api.allorigins.win/get?url=' + encodeURIComponent(url);
      const response = await fetch(proxyUrl);

      if (!response.ok) {
        throw new Error(`HTTP 错误: ${response.status}`);
      }

      const data = await response.json();

      if (!data.contents) {
        throw new Error('无法获取页面内容');
      }

      return data.contents;
    } catch (error) {
      console.error('从 Rong Chang 抓取内容失败:', error);
      return null;
    }
  }

  // 解析内容
  parseContent(html) {
    const title = HtmlParser.parseTitle(html);
    const content = HtmlParser.parseContent(html);
    const vocabulary = HtmlParser.parseVocabulary(html);
    const sentences = HtmlParser.parseSentences(html);

    return {
      title,
      content,
      vocabulary,
      sentences
    };
  }

  // 转换为内部数据结构
  convertToInternalStructure(parsedContent, config) {
    const content = [];
    const id = `rongchang_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // 添加文章内容
    if (config.modules.article) {
      content.push(new ArticleContent({
        id: `${id}_article`,
        difficulty: config.difficulty,
        title: parsedContent.title,
        content: parsedContent.content,
        translation: '',
        vocabulary: [],
        grammarPoints: []
      }));
    }

    // 添加词汇
    if (config.modules.vocabulary) {
      parsedContent.vocabulary.forEach((vocab, index) => {
        content.push(new VocabularyContent({
          id: `${id}_vocab_${index}`,
          difficulty: config.difficulty,
          word: vocab.word,
          pronunciation: vocab.pronunciation,
          definition: vocab.definition,
          exampleSentence: vocab.exampleSentence,
          translation: vocab.translation,
          synonyms: vocab.synonyms,
          antonyms: vocab.antonyms
        }));
      });
    }

    // 添加句子
    if (config.modules.sentence) {
      parsedContent.sentences.forEach((sentence, index) => {
        content.push(new SentenceContent({
          id: `${id}_sentence_${index}`,
          difficulty: config.difficulty,
          sentence: sentence,
          translation: '',
          grammarPoints: [],
          vocabulary: []
        }));
      });
    }

    return content;
  }

  // 生成内容
  async generate(config = null) {
    const generationConfig = config || new GenerationConfig();

    try {
      const html = await this.fetchContent();

      if (!html) {
        return this.createFallbackResponse(generationConfig);
      }

      const parsedContent = this.parseContent(html);
      const internalContent = this.convertToInternalStructure(parsedContent, generationConfig);

      const response = new GenerationResponse({
        id: `gen_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        request: { config: generationConfig },
        content: internalContent,
        generatedAt: new Date().toISOString(),
        version: '1.0'
      });

      console.log('成功从 Rong Chang 生成内容');
      return response;
    } catch (error) {
      console.error('从 Rong Chang 生成内容失败:', error);
      return this.createFallbackResponse(generationConfig);
    }
  }

  // 创建备用响应
  createFallbackResponse(config) {
    const id = `fallback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const content = [];

    content.push(new ArticleContent({
      id: `${id}_article`,
      difficulty: config.difficulty,
      title: '备用文章',
      content: '这是一个备用的英语学习文章。由于系统暂时不可用，我们为您提供了这篇通用内容。请稍后再试。',
      translation: 'This is a fallback English learning article. Due to temporary system unavailability, we provide this general content for you. Please try again later.',
      vocabulary: [],
      grammarPoints: []
    }));

    content.push(new VocabularyContent({
      id: `${id}_vocab_0`,
      difficulty: config.difficulty,
      word: 'example',
      pronunciation: '/ɪɡˈzɑːmpl/',
      definition: 'n. 例子，实例',
      exampleSentence: 'This is an example sentence.',
      translation: '例子，实例',
      synonyms: ['instance', 'sample'],
      antonyms: []
    }));

    return new GenerationResponse({
      id,
      request: { config },
      content,
      generatedAt: new Date().toISOString(),
      version: '1.0'
    });
  }
}

// 导出单例实例
const rongChangContentGenerator = new RongChangContentGenerator();
export { rongChangContentGenerator };
export default RongChangContentGenerator;
