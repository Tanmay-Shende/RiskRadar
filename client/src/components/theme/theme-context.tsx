import React, { createContext, useContext, useEffect, useState } from 'react';

type ThemeType = 'default' | 'modern';

interface ThemeContextProps {
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;
}

const ThemeContext = createContext<ThemeContextProps | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeType>(() => {
    const savedTheme = localStorage.getItem('risk-theme');
    return (savedTheme as ThemeType) || 'default';
  });

  useEffect(() => {
    localStorage.setItem('risk-theme', theme);
    
    // Apply theme-specific class to document body
    if (theme === 'modern') {
      document.body.classList.add('modern-theme');
    } else {
      document.body.classList.remove('modern-theme');
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}