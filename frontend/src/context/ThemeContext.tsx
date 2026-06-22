import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';

type Theme = 'LIGHT' | 'DARK' | 'SYSTEM';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => Promise<void>;
  actualTheme: 'LIGHT' | 'DARK';
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, refreshUser } = useAuth();
  const [theme, setThemeState] = useState<Theme>('SYSTEM');
  const [actualTheme, setActualTheme] = useState<'LIGHT' | 'DARK'>('DARK');

  useEffect(() => {
    if (user?.theme) {
      setThemeState(user.theme as Theme);
    }
  }, [user]);

  useEffect(() => {
    const applyTheme = () => {
      let rootTheme: 'LIGHT' | 'DARK' = 'DARK';
      
      if (theme === 'SYSTEM') {
        rootTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'DARK' : 'LIGHT';
      } else {
        rootTheme = theme as 'LIGHT' | 'DARK';
      }

      setActualTheme(rootTheme);
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(rootTheme.toLowerCase());
    };

    applyTheme();

    if (theme === 'SYSTEM') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => applyTheme();
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [theme]);

  const setTheme = async (newTheme: Theme) => {
    setThemeState(newTheme);
    try {
      await api.put('/auth/profile', { theme: newTheme });
      await refreshUser();
    } catch (error) {
      console.error('Failed to update theme on server:', error);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, actualTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
