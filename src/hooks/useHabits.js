"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useApp } from './useAppContext';

const HabitsContext = createContext();

export function HabitsProvider({ children }) {
  const { user, addPoints, isInitialized: appInitialized, selectedDate } = useApp();
  const [habits, setHabits] = useState([]);
  const [records, setRecords] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initial mock data
  const initialHabits = [
    { id: 'h1', title: '认真早起', icon: '☀️', color: '#F59E0B', points: 10, type: 'daily', maxTimes: 1, category: '生活', duration: 0, desc: '早上8:00前起床打卡' },
    { id: 'h2', title: '课外阅读', icon: '📚', color: '#3B82F6', points: 15, type: 'daily', maxTimes: 1, category: '学习', duration: 30, desc: '每天坚持阅读30分钟' },
    { id: 'h3', title: '整理书桌', icon: '🧹', color: '#10B981', points: 5, type: 'daily', maxTimes: 1, category: '生活', duration: 10, desc: '学习后整理桌面环境' },
    { id: 'h4', title: '喝足5杯水', icon: '💧', color: '#60A5FA', points: 5, type: 'daily_multiple', maxTimes: 5, category: '健康', duration: 0, desc: '补充水分，身体健康' },
    { id: 'h5', title: '看电视过久', icon: '📺', color: '#EF4444', points: -15, type: 'daily', maxTimes: 1, category: '生活', duration: 0, desc: '连续观看超过1小时' },
    { id: 'h6', title: '户外运动', icon: '🏃', color: '#10B981', points: 20, type: 'daily', maxTimes: 1, category: '运动', duration: 45, desc: '坚持每日户外运动' },
  ];

  // Load from local storage per user
  useEffect(() => {
    if (appInitialized && user?.id) {
      setIsInitialized(false); 
      const savedHabits = localStorage.getItem(`bj_habits_${user.id}`);
      const savedRecords = localStorage.getItem(`bj_habit_records_${user.id}`);
      
      if (savedHabits) {
        setHabits(JSON.parse(savedHabits));
      } else {
        setHabits(initialHabits);
      }
      
      if (savedRecords) {
        setRecords(JSON.parse(savedRecords));
      } else {
        setRecords([]);
      }
      
      setIsInitialized(true);
    }
  }, [user?.id, appInitialized]);

  // Sync to local storage when state changes (only after initialization)
  useEffect(() => {
    if (isInitialized && user?.id) {
      localStorage.setItem(`bj_habits_${user.id}`, JSON.stringify(habits));
    }
  }, [habits, user?.id, isInitialized]);

  useEffect(() => {
    if (isInitialized && user?.id) {
      localStorage.setItem(`bj_habit_records_${user.id}`, JSON.stringify(records));
    }
  }, [records, user?.id, isInitialized]);

  const addHabit = (habit) => {
    const newHabit = { 
      id: "h" + Date.now().toString(), 
      ...habit, 
      createdAt: new Date().toISOString() 
    };
    setHabits(prev => [...prev, newHabit]);
  };

  const updateHabit = (updatedHabit) => {
    setHabits(prev => prev.map(h => h.id === updatedHabit.id ? updatedHabit : h));
  };

  const deleteHabit = (id) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  };

  const checkIn = (habitId) => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    // Use current selectedDate for check-in to allow "patching" history as shown in Image 2 "可补打卡"
    const today = selectedDate || new Date().toISOString().split('T')[0];
    const habitRecordsToday = records.filter(r => r.habitId === habitId && r.date === today);

    if (habit.type === 'daily' && habitRecordsToday.length >= 1) {
      alert('当日已完成该习惯');
      return false;
    }
    if (habit.type === 'daily_multiple' && habitRecordsToday.length >= habit.maxTimes) {
      alert('当日次数已达上限');
      return false;
    }

    const newRecord = {
      id: "r" + Date.now().toString(),
      habitId,
      date: today,
      timestamp: new Date().toISOString(),
      pointsChange: habit.points
    };

    setRecords(prev => [newRecord, ...prev]);
    addPoints(habit.points);
    return true;
  };

  const getStats = () => {
    const today = new Date().toISOString().split('T')[0];
    const todayRecords = records.filter(r => r.date === today);
    const totalPointsFromHabits = records.reduce((sum, r) => sum + r.pointsChange, 0);
    const positiveCheckIns = records.filter(r => r.pointsChange > 0).length;
    const negativeCheckIns = records.filter(r => r.pointsChange < 0).length;

    return {
      totalCheckIns: records.length,
      todayCheckIns: todayRecords.length,
      totalPointsFromHabits,
      positiveCheckIns,
      negativeCheckIns,
      habitCount: habits.length
    };
  };

  return (
    <HabitsContext.Provider value={{
      habits,
      records,
      selectedDate,
      addHabit,
      updateHabit,
      deleteHabit,
      checkIn,
      getStats,
      isInitialized
    }}>
      {children}
    </HabitsContext.Provider>
  );
}

export function useHabits() {
  const context = useContext(HabitsContext);
  if (!context) throw new Error('useHabits must be used within a HabitsProvider');
  return context;
}
