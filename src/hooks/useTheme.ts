import { useEffect } from 'react';
import { useStore } from '../store';

export const useTheme = () => {
  const theme = useStore(s => s.settings.theme);
  const setTheme = useStore(s => s.setTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');
  return { theme, setTheme, toggleTheme };
};
