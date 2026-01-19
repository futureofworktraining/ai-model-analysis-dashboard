import React from 'react';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  isDark: boolean;
  setIsDark: (isDark: boolean) => void;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ isDark, setIsDark }) => {
  return (
    <button 
      onClick={() => setIsDark(!isDark)}
      className="w-14 h-14 rounded-2xl glass border-border-color flex items-center justify-center hover:scale-110 active:scale-95 transition-all group relative overflow-hidden"
      aria-label="Toggle theme"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
      {isDark ? (
        <Sun className="w-6 h-6 text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.4)] animate-in zoom-in-95" />
      ) : (
        <Moon className="w-6 h-6 text-slate-700 animate-in zoom-in-95" />
      )}
    </button>
  );
};
