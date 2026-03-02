// React Hook - 内容生成器
// 提供内容生成的状态管理和触发方法

import { useState, useEffect, useCallback, useRef } from 'react';
import { contentGenerator } from '../services/content/ContentGenerator';
import { GenerationConfig } from '../services/content/types';

export function useContentGenerator(initialConfig = null) {
  const [isLoading, setIsLoading] = useState(false);
  const [content, setContent] = useState(null);
  const [error, setError] = useState(null);
  const [config, setConfig] = useState(initialConfig);
  const [generationStats, setGenerationStats] = useState(null);
  const [lastGeneratedAt, setLastGeneratedAt] = useState(null);

  // 用于取消未完成的请求
  const abortControllerRef = useRef(null);

  // 初始化配置
  useEffect(() => {
    if (initialConfig) {
      const genConfig = initialConfig instanceof GenerationConfig ? initialConfig : new GenerationConfig(initialConfig);
      contentGenerator.setConfig(genConfig);
      setConfig(genConfig);
    }

    // 初始统计信息
    setGenerationStats(contentGenerator.getGenerationStats());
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

  return {
    // 状态
    isLoading,
    content,
    error,
    config,
    generationStats,
    lastGeneratedAt,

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
    isContentTypeAvailable
  };
}

export default useContentGenerator;
