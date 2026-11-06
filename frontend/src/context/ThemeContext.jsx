import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [accentColor, setAccentColor] = useState(() => {
    return localStorage.getItem('nexora_accent') || 'violet'; // 'violet' | 'cyan' | 'emerald'
  });

  const [reducedMotion, setReducedMotion] = useState(() => {
    const saved = localStorage.getItem('nexora_reduced_motion');
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    localStorage.setItem('nexora_accent', accentColor);
    document.documentElement.setAttribute('data-accent', accentColor);
  }, [accentColor]);

  useEffect(() => {
    localStorage.setItem('nexora_reduced_motion', String(reducedMotion));
  }, [reducedMotion]);

  return (
    <ThemeContext.Provider
      value={{
        accentColor,
        setAccentColor,
        reducedMotion,
        setReducedMotion,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

