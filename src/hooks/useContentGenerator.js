// React Hook - 内容生成器
// 提供内容生成的状态管理和触发方法

import { useState, useEffect, useCallback, useRef } from 'react';
import { contentGenerator } from '../services/content/ContentGenerator';
import { GenerationConfig, DifficultyFeedback } from '../services/content/types';
import historyStorageService from '../services/history/HistoryStorageService';
import { ReadingRecord } from '../services/content/types';

export function useContentGenerator(initialConfig = null) {
  const [isLoading, setIsLoading] = useState(false);
  const [content, setContent] = useState(null);
  const [error, setError] = useState(null);
  const [config, setConfig] = useState(initialConfig);
  const [generationStats, setGenerationStats] = useState(null);
  const [lastGeneratedAt, setLastGeneratedAt] = useState(null);

  // 难度状态
  const [difficultyState, setDifficultyState] = useState(null);
  const [feedbackHistory, setFeedbackHistory] = useState([]);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // 用于取消未完成的请求
  const abortControllerRef = useRef(null);
  // 用于存储难度监听器的清理函数
  const difficultyListenerCleanupRef = useRef(null);

  // 初始化配置和难度状态
  useEffect(() => {
    if (initialConfig) {
      const genConfig = initialConfig instanceof GenerationConfig ? initialConfig : new GenerationConfig(initialConfig);
      contentGenerator.setConfig(genConfig);
      setConfig(genConfig);
    }

    // 初始统计信息
    setGenerationStats(contentGenerator.getGenerationStats());

    // 初始难度状态
    setDifficultyState(contentGenerator.getDifficultyState());
    setFeedbackHistory(contentGenerator.getDifficultyHistory(10));

    // 添加难度状态监听器
    difficultyListenerCleanupRef.current = contentGenerator.addDifficultyListener((state) => {
      setDifficultyState(state);
      setFeedbackHistory(contentGenerator.getDifficultyHistory(10));
    });

    // 清理函数
    return () => {
      if (difficultyListenerCleanupRef.current) {
        difficultyListenerCleanupRef.current();
      }
    };
  }, [initialConfig]);

  // 触发内容生成
  const generate = useCallback(async (generateConfig = null) => {
    if (isLoading) {
      console.warn('正在生成内容，请稍候');
      return;
    }

    setIsLoading(true);
    setError(null);
    setContent(null);

    // 取消之前的请求（如果有）
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      // 确定使用的配置
      const targetConfig = generateConfig || config || contentGenerator.getConfig();

      // 执行生成
      const result = await contentGenerator.generateDailyReading(targetConfig);

      if (result.success === false) {
        // 处理错误结果
        setError(result.message);
        if (result.details) {
          console.error('生成失败详情:', result.details);
        }
      } else {
        // 成功生成
        setContent(result);
        setLastGeneratedAt(new Date());

        // 更新统计信息
        setGenerationStats(contentGenerator.getGenerationStats());

        // 更新当前配置（如果使用了新配置）
        if (generateConfig) {
          const genConfig = generateConfig instanceof GenerationConfig ? generateConfig : new GenerationConfig(generateConfig);
          setConfig(genConfig);
        }

        // 自动保存到阅读历史
        try {
          const readingRecord = new ReadingRecord({
            id: result.id || `reading_${Date.now()}`,
            contentId: result.id,
            contentType: result.content?.[0]?.type || 'mixed',
            difficulty: config.difficulty,
            duration: 0, // 默认时长为0，用户可后续更新
            feedback: null,
            completed: false,
            notes: '',
            timestamp: new Date().toISOString(),
            tags: []
          });

          historyStorageService.saveReading(readingRecord);
        } catch (error) {
          console.error('Failed to save reading history:', error);
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('请求已取消');
      } else {
        console.error('内容生成失败:', err);
        setError(err.message || '内容生成失败');
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [isLoading, config]);

  // 快速生成（使用默认配置）
  const generateQuick = useCallback(async () => {
    return generate();
  }, [generate]);

  // 按难度生成
  const generateByDifficulty = useCallback(async (difficulty) => {
    const newConfig = {
      ...config,
      difficulty
    };
    return generate(newConfig);
  }, [generate, config]);

  // 按主题生成
  const generateByTopic = useCallback(async (topic) => {
    const newConfig = {
      ...config,
      topic
    };
    return generate(newConfig);
  }, [generate, config]);

  // 按内容类型生成
  const generateByContentType = useCallback(async (contentType) => {
    const newConfig = {
      ...config,
      contentTypes: [contentType]
    };
    return generate(newConfig);
  }, [generate, config]);

  // 预生成内容
  const pregenerate = useCallback(async (count = 3) => {
    if (isLoading) {
      console.warn('正在生成内容，请稍候');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const results = await contentGenerator.pregenerateContent(count);
      console.log(`预生成了 ${results.length} 份内容`);

      // 更新统计信息
      setGenerationStats(contentGenerator.getGenerationStats());

      return results;
    } catch (err) {
      console.error('预生成失败:', err);
      setError(err.message || '预生成失败');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  // 更新配置
  const updateConfig = useCallback((newConfig) => {
    const genConfig = newConfig instanceof GenerationConfig ? newConfig : new GenerationConfig(newConfig);
    contentGenerator.setConfig(genConfig);
    setConfig(genConfig);

    return genConfig;
  }, []);

  // 合并配置
  const mergeConfig = useCallback((partialConfig) => {
    const mergedConfig = contentGenerator.mergeConfig(partialConfig);
    setConfig(mergedConfig);
    return mergedConfig;
  }, []);

  // 清除状态
  const clear = useCallback(() => {
    setContent(null);
    setError(null);
    setLastGeneratedAt(null);
    contentGenerator.clear();
    setGenerationStats(contentGenerator.getGenerationStats());
  }, []);

  // 重置到默认配置
  const resetConfig = useCallback(() => {
    const defaultConfig = contentGenerator.getConfig();
    setConfig(defaultConfig);
    return defaultConfig;
  }, []);

  // 获取生成历史
  const getHistory = useCallback(() => {
    return contentGenerator.getGenerationHistory();
  }, []);

  // 获取内容来源信息
  const getContentSources = useCallback(() => {
    return contentGenerator.getContentSources();
  }, []);

  // 获取支持的难度级别
  const getSupportedDifficulties = useCallback(() => {
    return contentGenerator.getSupportedDifficulties();
  }, []);

  // 获取支持的内容类型
  const getSupportedContentTypes = useCallback(() => {
    return contentGenerator.getSupportedContentTypes();
  }, []);

  // 获取支持的主题
  const getSupportedTopics = useCallback(() => {
    return contentGenerator.getSupportedTopics();
  }, []);

  // 获取统计信息
  const getStats = useCallback(() => {
    return contentGenerator.getGenerationStats();
  }, []);

  // 检查是否正在生成
  const isGenerating = useCallback(() => {
    return isLoading;
  }, [isLoading]);

  // 检查内容模块是否可用
  const isModuleAvailable = useCallback((moduleName) => {
    return contentGenerator.isModuleAvailable(moduleName);
  }, []);

  // 检查内容类型是否可用
  const isContentTypeAvailable = useCallback((contentType) => {
    return contentGenerator.isContentTypeAvailable(contentType);
  }, []);

  // ==================== 难度反馈相关方法 ====================

  // 记录难度反馈
  const recordDifficultyFeedback = useCallback((feedback, notes = '') => {
    if (!content || !content.content || content.content.length === 0) {
      console.warn('没有可用的内容来记录反馈');
      return null;
    }

    // 获取第一个内容项的 ID 作为关联
    const contentId = content.content[0]?.id || content.id || 'unknown';

    const record = contentGenerator.recordDifficultyFeedback(contentId, feedback, notes);
    setFeedbackSubmitted(true);

    // 更新对应的历史记录
    try {
      // 查找关联的阅读记录
      const readingRecords = historyStorageService.getReadingByDate(new Date());

      if (readingRecords.length > 0) {
        // 找到最新的记录并更新
        const latestRecord = [...readingRecords].sort((a, b) =>
          new Date(b.timestamp) - new Date(a.timestamp)
        )[0];

        const updatedRecord = new ReadingRecord({
          ...latestRecord.toJSON(),
          feedback,
          notes
        });

        historyStorageService.saveReading(updatedRecord);
      }
    } catch (error) {
      console.error('Failed to update reading history with feedback:', error);
    }

    // 3秒后重置提交状态
    setTimeout(() => {
      setFeedbackSubmitted(false);
    }, 3000);

    return record;
  }, [content]);

  // 记录"太简单"反馈
  const recordTooEasy = useCallback((notes = '') => {
    return recordDifficultyFeedback(DifficultyFeedback.TOO_EASY, notes);
  }, [recordDifficultyFeedback]);

  // 记录"刚好"反馈
  const recordJustRight = useCallback((notes = '') => {
    return recordDifficultyFeedback(DifficultyFeedback.JUST_RIGHT, notes);
  }, [recordDifficultyFeedback]);

  // 记录"太难"反馈
  const recordTooHard = useCallback((notes = '') => {
    return recordDifficultyFeedback(DifficultyFeedback.TOO_HARD, notes);
  }, [recordDifficultyFeedback]);

  // 获取当前难度
  const getCurrentDifficulty = useCallback(() => {
    return contentGenerator.getCurrentDifficulty();
  }, []);

  // 获取难度历史
  const getDifficultyHistory = useCallback((limit = 10) => {
    return contentGenerator.getDifficultyHistory(limit);
  }, []);

  // 重置难度状态
  const resetDifficultyState = useCallback(() => {
    contentGenerator.resetDifficultyState();
    setFeedbackSubmitted(false);
  }, []);

  // 设置难度调整策略
  const setDifficultyStrategy = useCallback((strategy) => {
    contentGenerator.setDifficultyStrategy(strategy);
  }, []);

  // 获取难度调整策略
  const getDifficultyStrategy = useCallback(() => {
    return contentGenerator.getDifficultyStrategy();
  }, []);

  // 获取难度统计信息
  const getDifficultyStats = useCallback(() => {
    return contentGenerator.getDifficultyStats();
  }, []);

  return {
    // 状态
    isLoading,
    content,
    error,
    config,
    generationStats,
    lastGeneratedAt,

    // 难度状态
    difficultyState,
    feedbackHistory,
    feedbackSubmitted,

    // 生成方法
    generate,
    generateQuick,
    generateByDifficulty,
    generateByTopic,
    generateByContentType,
    pregenerate,

    // 配置管理
    updateConfig,
    mergeConfig,
    resetConfig,

    // 工具方法
    clear,
    getHistory,
    getContentSources,
    getSupportedDifficulties,
    getSupportedContentTypes,
    getSupportedTopics,
    getStats,
    isGenerating,
    isModuleAvailable,
    isContentTypeAvailable,

    // 难度反馈方法
    recordDifficultyFeedback,
    recordTooEasy,
    recordJustRight,
    recordTooHard,
    getCurrentDifficulty,
    getDifficultyHistory,
    resetDifficultyState,
    setDifficultyStrategy,
    getDifficultyStrategy,
    getDifficultyStats
  };
}

export default useContentGenerator;
