import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

const THEMES = {
  light: 'theme-light',
  brown: 'theme-brown',
  yellow: 'theme-yellow',
  dark: 'theme-dark',
  'dark-brown': 'theme-dark-brown',
  'dark-yellow': 'theme-dark-yellow',
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');
  const [isDark, setIsDark] = useState(false);
  
  // Initialize theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
    setIsDark(savedTheme.startsWith('dark'));
  }, []);
  
  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    
    // Remove all theme classes
    Object.values(THEMES).forEach(themeClass => {
      root.classList.remove(themeClass);
      body.classList.remove(themeClass);
    });
    
    // Add current theme class
    root.classList.add(THEMES[theme]);
    body.classList.add(THEMES[theme]);
    
    // Save to localStorage
    localStorage.setItem('theme', theme);
    
    // Update dark mode state
    setIsDark(theme.startsWith('dark'));
  }, [theme]);
  
  const changeTheme = (newTheme) => {
    setTheme(newTheme);
  };
  
  const toggleDarkMode = () => {
    if (isDark) {
      // Switch to light version of current theme
      const lightTheme = theme.replace('dark-', '');
      setTheme(lightTheme);
    } else {
      // Switch to dark version of current theme
      setTheme(`dark-${theme}`);
    }
  };
  
  const getAvailableThemes = () => {
    return [
      { key: 'light', name: 'Light', description: 'Clean white theme' },
      { key: 'brown', name: 'Brown', description: 'Warm brown theme' },
      { key: 'yellow', name: 'Yellow', description: 'Bright yellow theme' },
      { key: 'dark', name: 'Dark', description: 'Dark theme' },
      { key: 'dark-brown', name: 'Dark Brown', description: 'Dark brown theme' },
      { key: 'dark-yellow', name: 'Dark Yellow', description: 'Dark yellow theme' },
    ];
  };
  
  const value = {
    theme,
    isDark,
    changeTheme,
    toggleDarkMode,
    getAvailableThemes,
  };
  
  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};