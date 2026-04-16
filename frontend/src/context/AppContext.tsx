import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { UserProfile, Language } from '../types';
import { api } from '../api';

interface AppContextValue {
  user: UserProfile | null;
  setUser: (u: UserProfile) => void;
  lang: Language;
  isOnboarded: boolean;
  completeOnboarding: (profile: UserProfile) => Promise<void>;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
}

const AppContext = createContext<AppContextValue>(null!);

const DEFAULT_PROFILE: UserProfile = {
  id: '',
  city: 'Bangalore',
  zones: [],
  interests: [],
  language: 'en',
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<UserProfile | null>(null);
  const [isOnboarded, setIsOnboarded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('discover_user');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUserState(parsed);
        setIsOnboarded(true);
      } catch {
        localStorage.removeItem('discover_user');
      }
    }
  }, []);

  const setUser = useCallback((u: UserProfile) => {
    setUserState(u);
    localStorage.setItem('discover_user', JSON.stringify(u));
  }, []);

  const completeOnboarding = useCallback(async (profile: UserProfile) => {
    const saved = await api.saveProfile(profile);
    setUser(saved);
    setIsOnboarded(true);
  }, [setUser]);

  const updateProfile = useCallback(async (partial: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...partial };
    const saved = await api.saveProfile(updated);
    setUser(saved);
  }, [user, setUser]);

  const lang: Language = (user?.language as Language) || 'en';

  return (
    <AppContext.Provider value={{ user, setUser, lang, isOnboarded, completeOnboarding, updateProfile }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}

export function useProfile(): UserProfile {
  const { user } = useApp();
  return user || DEFAULT_PROFILE;
}
