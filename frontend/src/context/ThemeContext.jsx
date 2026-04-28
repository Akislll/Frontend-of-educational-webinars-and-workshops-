import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    console.error('❌ useTheme called outside ThemeProvider! This can happen during HMR.');
    
    // During development, provide a fallback to prevent crashes during HMR
    if (import.meta.env.DEV) {
      console.warn('⚠️ Providing fallback theme context for development HMR');
      return {
        theme: 'light',
        toggleTheme: () => {},
        setTheme: () => {}
      };
    }
    
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('eduweb-theme');
    return savedTheme || 'light';
  });

  useEffect(() => {
    localStorage.setItem('eduweb-theme', theme);
    
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};