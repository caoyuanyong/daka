"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useApp } from './useAppContext';
import { getEbbinghausDates } from '@/utils/ebbinghaus';

const LearningContext = createContext();

export function LearningProvider({ children }) {
  const { user, isInitialized: appInitialized, addPoints, selectedDate, setSelectedDate } = useApp();
  const [plans, setPlans] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load plans for current member
  useEffect(() => {
    if (appInitialized && user?.id) {
      setIsInitialized(false); 
      const savedPlans = localStorage.getItem(`bj_plans_${user.id}`);
      if (savedPlans) {
        setPlans(JSON.parse(savedPlans));
      } else {
        // Default seed data
        const today = new Date().toISOString().split('T')[0];
        setPlans([
          { 
            id: 'p1', 
            title: "背诵英语单词", 
            date: today,
            timeType: 'range',
            startTime: '08:00',
            endTime: '08:30',
            timeValue: "08:00 - 08:30", 
            completed: false, 
            category: "学习",
            reward: 10
          },
          { 
            id: 'p2', 
            title: "数学练习题", 
            date: today,
            timeType: 'duration',
            duration: 45,
            timeValue: 45, 
            completed: true, 
            category: "学习",
            reward: 20
          },
        ]);
      }
      setIsInitialized(true);
    }
  }, [user?.id, appInitialized]);

  // Save plans
  useEffect(() => {
    if (isInitialized && user?.id) {
      localStorage.setItem(`bj_plans_${user.id}`, JSON.stringify(plans));
    }
  }, [plans, user?.id, isInitialized]);

  const addPlan = (planData) => {
    addPlans([planData]);
  };

  const addPlans = (plansData) => {
    const allNewPlans = [];
    const now = Date.now();

    plansData.forEach((planData, pIndex) => {
      const baseId = `p${now}_${pIndex}`;
      const normalizedPlan = {
        ...planData,
        timeValue: planData.timeType === 'range' 
          ? `${planData.startTime} - ${planData.endTime}` 
          : (planData.duration || 0)
      };

      if (planData.repeatType === 'EBBINGHAUS' && planData.ebbinghausMode) {
        const dates = getEbbinghausDates(planData.date || new Date(), planData.ebbinghausMode);
        dates.forEach((date, dIndex) => {
          allNewPlans.push({
            ...normalizedPlan,
            id: `${baseId}_${dIndex}`,
            date: date,
            title: dIndex === 0 ? planData.title : `${planData.title} (复习 ${dIndex})`,
            completed: false
          });
        });
      } else {
        allNewPlans.push({
          ...normalizedPlan,
          id: baseId,
          date: planData.date || new Date().toISOString().split('T')[0],
          completed: false
        });
      }
    });

    setPlans(prev => [...prev, ...allNewPlans]);
  };

  const togglePlan = (id) => {
    const target = plans.find(p => p.id === id);
    if (!target) return;
    const newCompleted = !target.completed;
    if (addPoints) {
      addPoints(newCompleted ? (Number(target.reward) || 0) : -(Number(target.reward) || 0));
    }
    setPlans(prev => prev.map(p => p.id === id ? { ...p, completed: newCompleted } : p));
  };

  const deletePlan = (id) => {
    setPlans(prev => prev.filter(p => p.id !== id));
  };

  const dailyPlans = useMemo(() => {
    return plans.filter(p => p.date === selectedDate);
  }, [plans, selectedDate]);

  const weeklyStats = useMemo(() => {
    if (!selectedDate) return [];
    const curr = new Date(selectedDate);
    const day = curr.getDay();
    const diff = curr.getDate() - (day === 0 ? 6 : day - 1);
    const monday = new Date(curr.setDate(diff));
    
    const week = [];
    const weekLabels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const displayDate = `${d.getMonth() + 1}/${d.getDate()}`;
      
      week.push({
        label: weekLabels[i],
        date: displayDate,
        fullDate: dateStr,
        completion: plans.filter(p => p.date === dateStr && p.completed).length / 
                    (plans.filter(p => p.date === dateStr).length || 1)
      });
    }
    return week;
  }, [plans, selectedDate]);

  return (
    <LearningContext.Provider value={{ 
      plans: dailyPlans, 
      allPlans: plans, 
      selectedDate,
      setSelectedDate,
      weeklyStats,
      addPlan, 
      addPlans,
      togglePlan, 
      deletePlan,
      isInitialized 
    }}>
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const context = useContext(LearningContext);
  if (!context) throw new Error('useLearning must be used within a LearningProvider');
  return context;
}

export function useLearningPlan() {
  return useLearning();
}
