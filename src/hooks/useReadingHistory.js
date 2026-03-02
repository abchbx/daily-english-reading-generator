// React Hook - 阅读历史记录管理
// 提供阅读历史的状态管理和操作方法

import { useState, useEffect, useCallback } from 'react';
import historyStorageService from '../services/history/HistoryStorageService';

export function useReadingHistory() {
  const [readings, setReadings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [totalDays, setTotalDays] = useState(0);
  const [stats, setStats] = useState(null);

  // 初始化加载数据
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // 加载历史记录
        const allReadings = historyStorageService.getAllReadings();
        setReadings(allReadings);

        // 加载统计信息
        const streak = historyStorageService.getCurrentStreak();
        const longest = historyStorageService.getLongestStreak();
        const days = historyStorageService.getTotalDays();
        const statistics = historyStorageService.getStats();

        setCurrentStreak(streak);
        setLongestStreak(longest);
        setTotalDays(days);
        setStats(statistics);
      } catch (err) {
        console.error('Failed to load reading history:', err);
        setError(err.message || '加载阅读历史失败');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // 获取历史记录（支持分页）
  const fetchReadings = useCallback(async (limit = 100, offset = 0) => {
    try {
      setIsLoading(true);
      setError(null);

      const records = historyStorageService.getAllReadings(limit, offset);
      setReadings(records);

      return records;
    } catch (err) {
      console.error('Failed to fetch readings:', err);
      setError(err.message || '获取历史记录失败');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 获取指定日期的记录
  const fetchReadingByDate = useCallback(async (date) => {
    try {
      setError(null);

      const records = historyStorageService.getReadingByDate(date);
      return records;
    } catch (err) {
      console.error('Failed to fetch reading by date:', err);
      setError(err.message || '获取指定日期记录失败');
      return [];
    }
  }, []);

  // 删除记录
  const deleteReading = useCallback(async (id) => {
    try {
      setError(null);

      const deleted = historyStorageService.deleteReading(id);

      if (deleted) {
        // 更新本地状态
        setReadings(prev => prev.filter(reading => reading.id !== id));

        // 刷新统计信息
        setCurrentStreak(historyStorageService.getCurrentStreak());
        setLongestStreak(historyStorageService.getLongestStreak());
        setTotalDays(historyStorageService.getTotalDays());
        setStats(historyStorageService.getStats());
      }

      return deleted;
    } catch (err) {
      console.error('Failed to delete reading:', err);
      setError(err.message || '删除记录失败');
      return null;
    }
  }, []);

  // 刷新连续打卡数据
  const refreshStreak = useCallback(() => {
    try {
      const streak = historyStorageService.getCurrentStreak();
      const longest = historyStorageService.getLongestStreak();
      const days = historyStorageService.getTotalDays();

      setCurrentStreak(streak);
      setLongestStreak(longest);
      setTotalDays(days);
    } catch (err) {
      console.error('Failed to refresh streak:', err);
      setError(err.message || '刷新连续打卡数据失败');
    }
  }, []);

  // 清空所有记录
  const clearAll = useCallback(async () => {
    try {
      setError(null);

      const result = historyStorageService.clearAllReadings();

      setReadings([]);
      setCurrentStreak(0);
      setLongestStreak(0);
      setTotalDays(0);
      setStats(historyStorageService.getStats());

      return result;
    } catch (err) {
      console.error('Failed to clear all readings:', err);
      setError(err.message || '清空所有记录失败');
      return null;
    }
  }, []);

  // 保存新记录
  const saveReading = useCallback(async (record) => {
    try {
      setError(null);

      const savedRecord = historyStorageService.saveReading(record);

      // 更新本地状态
      setReadings(prev => [savedRecord, ...prev]);

      // 刷新统计信息
      setCurrentStreak(historyStorageService.getCurrentStreak());
      setLongestStreak(historyStorageService.getLongestStreak());
      setTotalDays(historyStorageService.getTotalDays());
      setStats(historyStorageService.getStats());

      return savedRecord;
    } catch (err) {
      console.error('Failed to save reading:', err);
      setError(err.message || '保存记录失败');
      return null;
    }
  }, []);

  // 获取统计信息
  const getStats = useCallback(() => {
    return historyStorageService.getStats();
  }, []);

  // 获取会话信息
  const getSessions = useCallback((limit = 100, offset = 0) => {
    return historyStorageService.getAllSessions(limit, offset);
  }, []);

  // 检查是否有记录
  const hasReadings = useCallback(() => {
    return readings.length > 0;
  }, [readings.length]);

  // 获取记录数量
  const getReadingCount = useCallback(() => {
    return readings.length;
  }, [readings.length]);

  // 导出数据
  const exportData = useCallback(() => {
    return historyStorageService.exportData();
  }, []);

  // 获取阅读详情
  const getReadingDetail = useCallback((id) => {
    return readings.find(reading => reading.id === id);
  }, [readings]);

  // 导入数据
  const importData = useCallback(async (jsonData) => {
    try {
      setIsLoading(true);
      setError(null);

      const success = historyStorageService.importData(jsonData);

      if (success) {
        // 重新加载数据
        const allReadings = historyStorageService.getAllReadings();
        setReadings(allReadings);

        setCurrentStreak(historyStorageService.getCurrentStreak());
        setLongestStreak(historyStorageService.getLongestStreak());
        setTotalDays(historyStorageService.getTotalDays());
        setStats(historyStorageService.getStats());
      } else {
        throw new Error('导入数据失败');
      }

      return success;
    } catch (err) {
      console.error('Failed to import data:', err);
      setError(err.message || '导入数据失败');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    // 状态
    readings,
    isLoading,
    error,
    currentStreak,
    longestStreak,
    totalDays,
    stats,

    // 操作方法
    fetchReadings,
    fetchReadingByDate,
    deleteReading,
    refreshStreak,
    clearAll,
    saveReading,
    getStats,
    getSessions,
    hasReadings,
    getReadingCount,
    exportData,
    importData,
    getReadingDetail
  };
}

export default useReadingHistory;
