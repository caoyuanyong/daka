"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useApp } from './useAppContext';

const RewardsContext = createContext();

const DEFAULT_WISHES = [
  { id: 'w1', title: '吃一支冰淇淋', icon: '🍦', cost: 10, category: '食品', repeatType: 'MULTIPLE', count: 0 },
  { id: 'w2', title: '玩30分钟游戏', icon: '🎮', cost: 20, category: '娱乐', repeatType: 'MULTIPLE', count: 0 },
  { id: 'w3', title: '买一套新乐高', icon: '🧱', cost: 100, category: '玩具', repeatType: 'SINGLE', count: 0 },
];

const DEFAULT_MEDALS = [
  { id: 'm1', title: '初露锋芒', icon: '🥈', desc: '累计完成5个任务', target: 5, current: 0, unlocked: false, reward: 20 },
  { id: 'm2', title: '打卡达人', icon: '🥇', desc: '连续打卡7天', target: 7, current: 0, unlocked: false, reward: 50 },
  { id: 'm3', title: '博览群书', icon: '📚', desc: '累计阅读10小时', target: 600, current: 0, unlocked: false, reward: 100 },
];

export function RewardsProvider({ children }) {
  const { user, addPoints, isInitialized: appInitialized } = useApp();
  const [wishes, setWishes] = useState(DEFAULT_WISHES);
  const [medals, setMedals] = useState(DEFAULT_MEDALS);
  const [history, setHistory] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load data
  useEffect(() => {
    if (appInitialized && user?.id) {
      const savedWishes = localStorage.getItem(`bj_wishes_${user.id}`);
      const savedMedals = localStorage.getItem(`bj_medals_${user.id}`);
      const savedHistory = localStorage.getItem(`bj_history_${user.id}`);
      
      if (savedWishes) setWishes(JSON.parse(savedWishes));
      if (savedMedals) setMedals(JSON.parse(savedMedals));
      if (savedHistory) setHistory(JSON.parse(savedHistory));
      
      setIsInitialized(true);
    }
  }, [user?.id, appInitialized]);

  // Save data
  useEffect(() => {
    if (isInitialized && user?.id) {
      localStorage.setItem(`bj_wishes_${user.id}`, JSON.stringify(wishes));
      localStorage.setItem(`bj_medals_${user.id}`, JSON.stringify(medals));
      localStorage.setItem(`bj_history_${user.id}`, JSON.stringify(history));
    }
  }, [wishes, medals, history, user?.id, isInitialized]);

  const addHistory = (type, amount, reason) => {
    const newItem = {
      id: Date.now(),
      type, // 'GAIN' or 'LOSS'
      amount,
      reason,
      date: new Date().toISOString()
    };
    setHistory(prev => [newItem, ...prev]);
  };

  const addWish = (wishData) => {
    const newWish = { ...wishData, id: 'w' + Date.now(), count: 0 };
    setWishes(prev => [...prev, newWish]);
  };

  const redeemWish = (id) => {
    const wish = wishes.find(w => w.id === id);
    if (!wish) return { success: false, message: '愿望不存在' };
    
    if (user.points < wish.cost) {
      return { success: false, message: `星星不足！还差 ${wish.cost - user.points} 个` };
    }

    addPoints(-wish.cost);
    setWishes(prev => prev.map(w => w.id === id ? { ...w, count: w.count + 1 } : w));
    addHistory('LOSS', wish.cost, `兑换愿望: ${wish.title}`);
    return { success: true, message: '兑换成功！快去享受吧' };
  };

  const checkMedals = (stats) => {
    // Logic to update medal current values and unlock them
    setMedals(prev => prev.map(m => {
      if (m.unlocked) return m;
      let newValue = m.current;
      if (m.id === 'm1') newValue = stats.completedTasks || 0;
      // ... more logic
      const isUnlocked = newValue >= m.target;
      if (isUnlocked && !m.unlocked) {
        addPoints(m.reward);
        addHistory('GAIN', m.reward, `解锁勋章: ${m.title}`);
      }
      return { ...m, current: newValue, unlocked: isUnlocked };
    }));
  };

  return (
    <RewardsContext.Provider value={{ 
      wishes, medals, history,
      addWish, redeemWish, addHistory, checkMedals,
      isInitialized 
    }}>
      {children}
    </RewardsContext.Provider>
  );
}

export function useRewards() {
  const context = useContext(RewardsContext);
  if (!context) throw new Error('useRewards must be used within a RewardsProvider');
  return context;
}
