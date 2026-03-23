"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useApp } from './useAppContext';

const PetContext = createContext();

export const ALL_PET_TYPES = [
  { id: 'teddy', name: '泰迪', icon: '🐶', rarity: 'common', cost: 0, desc: '活泼好动的小淘气' },
  { id: 'bichon', name: '比熊', icon: '🐩', rarity: 'common', cost: 100, desc: '像棉花糖一样软糯' },
  { id: 'husky', name: '哈士奇', icon: '🐺', rarity: 'rare', cost: 300, desc: '英俊潇洒的二哈' },
  { id: 'calico', name: '三花猫', icon: '🐱', rarity: 'rare', cost: 250, desc: '安静优雅的伙伴' },
  { id: 'devil', name: '小恶魔', icon: '😈', rarity: 'epic', cost: 800, desc: '有点调皮的神秘伙伴' },
  { id: 'phoenix', name: '烈焰凤凰', icon: '🦜', rarity: 'legendary', cost: 1500, desc: '浴火重生的神圣之鸟' },
  { id: 'mecha', name: '机械战甲', icon: '🤖', rarity: 'legendary', cost: 2000, desc: '充满未来科技感的守护者' },
  { id: 'dragon', name: '翡翠神龙', icon: '🐉', rarity: 'mythical', cost: 5000, desc: '掌控自然之力的上古神龙' },
];

export function PetProvider({ children }) {
  const { user, addPoints, isInitialized: appInitialized } = useApp();
  
  const initialPet = {
    id: 'p' + Date.now(),
    name: '小汤圆Buddy',
    typeId: 'teddy',
    level: 1,
    intimacy: 0,
    fullness: 80,
    cleanliness: 90,
    mood: 85,
    lastInteraction: new Date().toISOString()
  };

  const [pet, setPet] = useState(initialPet);
  const [myPets, setMyPets] = useState(['teddy']); // List of typeIds unlocked
  const [isInitialized, setIsInitialized] = useState(false);

  // Load from local storage per user
  useEffect(() => {
    if (appInitialized && user?.id) {
      setIsInitialized(false);
      const savedPet = localStorage.getItem(`bj_pet_${user.id}`);
      const savedMyPets = localStorage.getItem(`bj_my_pets_${user.id}`);
      
      if (savedPet) {
        setPet(JSON.parse(savedPet));
      } else {
        setPet(initialPet);
      }
      
      if (savedMyPets) {
        setMyPets(JSON.parse(savedMyPets));
      } else {
        setMyPets(['teddy']);
      }
      
      setIsInitialized(true);
    }
  }, [user?.id, appInitialized]);

  // Sync to local storage
  useEffect(() => {
    if (isInitialized && user?.id) {
      localStorage.setItem(`bj_pet_${user.id}`, JSON.stringify(pet));
      localStorage.setItem(`bj_my_pets_${user.id}`, JSON.stringify(myPets));
    }
  }, [pet, myPets, user?.id, isInitialized]);

  const levelName = (lvl) => {
    if (lvl >= 4) return '最佳伙伴';
    if (lvl >= 3) return '好伙伴';
    if (lvl >= 2) return '好朋友';
    return '刚认识';
  };

  const updateIntimacy = (amount) => {
    setPet(prev => {
      const newIntimacy = prev.intimacy + amount;
      let newLevel = prev.level;
      if (newIntimacy >= 300) newLevel = 4;
      else if (newIntimacy >= 150) newLevel = 3;
      else if (newIntimacy >= 50) newLevel = 2;
      return { ...prev, intimacy: newIntimacy, level: newLevel };
    });
  };

  const interact = (type) => {
    const config = {
      feed: { cost: 10, fullness: 20, intimacy: 5, mood: 5 },
      wash: { cost: 15, cleanliness: 30, intimacy: 8, mood: -5 },
      play: { cost: 20, mood: 30, fullness: -10, intimacy: 12 },
      sleep: { cost: 8, mood: 10, fullness: -5, intimacy: 3 }
    };

    const action = config[type];
    if (user.points < action.cost) {
      alert('星星不足，快去打卡赚星星吧！');
      return false;
    }

    addPoints(-action.cost);
    setPet(prev => ({
      ...prev,
      fullness: Math.min(100, Math.max(0, prev.fullness + (action.fullness || 0))),
      cleanliness: Math.min(100, Math.max(0, prev.cleanliness + (action.cleanliness || 0))),
      mood: Math.min(100, Math.max(0, prev.mood + (action.mood || 0))),
    }));
    updateIntimacy(action.intimacy);
    return true;
  };

  const unlockPet = (typeId) => {
    const petType = ALL_PET_TYPES.find(t => t.id === typeId);
    if (!petType) return;
    if (myPets.includes(typeId)) return switchPet(typeId);

    if (user.points < petType.cost) {
      alert('星星不足，无法领养新宠物');
      return;
    }

    addPoints(-petType.cost);
    setMyPets(prev => [...prev, typeId]);
    switchPet(typeId);
  };

  const switchPet = (typeId) => {
    setPet(prev => ({ ...prev, typeId }));
  };

  return (
    <PetContext.Provider value={{
      pet,
      myPets,
      interact,
      renamePet: (name) => setPet(prev => ({ ...prev, name })),
      unlockPet,
      switchPet,
      levelName: levelName(pet.level),
      isInitialized
    }}>
      {children}
    </PetContext.Provider>
  );
}

export function usePet() {
  const context = useContext(PetContext);
  if (!context) throw new Error('usePet must be used within a PetProvider');
  return context;
}
