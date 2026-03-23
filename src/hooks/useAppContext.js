"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

const DEFAULT_MEMBERS = [
  { id: 'm1', name: '测试用户', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lucky', points: 100, checkInDays: 0, role: 'primary' },
];

export function AppProvider({ children }) {
  const [members, setMembers] = useState(DEFAULT_MEMBERS);
  const [currentMemberId, setCurrentMemberId] = useState('m1');
  const [isVip, setIsVip] = useState(false);
  const [vipExpiry, setVipExpiry] = useState(2);
  const [isInitialized, setIsInitialized] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const [stats, setStats] = useState({
    todayLearningTime: 0,
    todayOutdoorTime: 0,
    todayTasks: { completed: 0, total: 0 },
    monthlyCompletion: 0,
  });

  // Load from local storage
  useEffect(() => {
    const savedMembers = localStorage.getItem('bj_members');
    const savedActiveId = localStorage.getItem('bj_active_member_id');
    const savedVip = localStorage.getItem('bj_is_vip');
    const savedVipExpiry = localStorage.getItem('bj_vip_expiry');
    const savedStats = localStorage.getItem('bj_stats');
    
    if (savedMembers) setMembers(JSON.parse(savedMembers));
    if (savedActiveId) setCurrentMemberId(savedActiveId);
    if (savedVip) setIsVip(JSON.parse(savedVip));
    if (savedVipExpiry) setVipExpiry(JSON.parse(savedVipExpiry));
    if (savedStats) setStats(JSON.parse(savedStats));
    
    setIsInitialized(true);
  }, []);

  // Save to local storage
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('bj_members', JSON.stringify(members));
      localStorage.setItem('bj_active_member_id', currentMemberId);
      localStorage.setItem('bj_is_vip', JSON.stringify(isVip));
      localStorage.setItem('bj_vip_expiry', JSON.stringify(vipExpiry));
      localStorage.setItem('bj_stats', JSON.stringify(stats));
    }
  }, [members, currentMemberId, isVip, vipExpiry, stats, isInitialized]);

  const currentUser = members.find(m => m.id === currentMemberId) || members[0];

  const addPoints = (amount) => {
    setMembers(prev => prev.map(m => 
      m.id === currentMemberId 
        ? { ...m, points: Math.max(0, m.points + Number(amount)) }
        : m
    ));
  };

  const addMember = (name, avatar) => {
    const newMember = {
      id: 'm' + Date.now(),
      name,
      avatar: avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
      points: 0,
      checkInDays: 0,
      role: 'secondary'
    };
    setMembers(prev => [...prev, newMember]);
    return newMember;
  };

  const updateMember = (id, updates) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const deleteMember = (id) => {
    if (members.find(m => m.id === id)?.role === 'primary') {
      alert('主档案不可删除');
      return;
    }
    setMembers(prev => prev.filter(m => m.id !== id));
    if (currentMemberId === id) setCurrentMemberId(members[0].id);
  };

  const switchMember = (id) => {
    setCurrentMemberId(id);
  };

  const activateVip = (code) => {
    if (!code || code.length !== 12) return { success: false, message: "激活码格式错误" };
    const daysToAdd = 31;
    setIsVip(true);
    setVipExpiry(prev => prev + daysToAdd);
    return { success: true, message: `激活成功！增加 ${daysToAdd} 天会员权益` };
  };

  const updateStats = (newStats) => {
    setStats(prev => ({ ...prev, ...newStats }));
  };

  return (
    <AppContext.Provider value={{ 
      user: { ...currentUser, isVip, vipExpiry }, 
      members, 
      currentMemberId,
      stats,
      selectedDate,
      setSelectedDate,
      addPoints, 
      addMember,
      updateMember,
      deleteMember,
      switchMember,
      activateVip, 
      updateStats,
      isInitialized 
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
}
