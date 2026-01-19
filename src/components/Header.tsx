import React, { useState, useRef, useEffect } from 'react';
import { Presentation, Cpu, Database, Brain, DollarSign, Zap, Layers, Scale, ChevronDown, Plus } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { PresetManager } from './PresetManager';
import { ChartSettings } from '../types';

interface HeaderProps {
  onSelectChart: (type: string, title: string) => void;
  onStartPresentation: () => void;
  onEditData: () => void;
  charts: ChartSettings[];
  onLoadPreset: (charts: ChartSettings[]) => void;
  isDark: boolean;
  setIsDark: (isDark: boolean) => void;
}

const ANALYSIS_TOOLS = [
  { id: 'intelligence', title: 'Intelligence', icon: Brain, color: 'from-blue-500 to-indigo-600' },
  { id: 'benchmarkcost', title: 'Cost Index', icon: DollarSign, color: 'from-emerald-500 to-teal-600' },
  { id: 'pricing', title: 'API Pricing', icon: DollarSign, color: 'from-green-500 to-lime-600' },
  { id: 'efficiency', title: 'Efficiency', icon: Zap, color: 'from-amber-500 to-orange-600' },
  { id: 'combined', title: 'Dual Axis', icon: Layers, color: 'from-violet-500 to-purple-600' },
  { id: 'quadrant', title: 'Quadrant', icon: Scale, color: 'from-cyan-500 to-blue-600' },
  { id: 'reasoning', title: 'Reasoning', icon: Zap, color: 'from-rose-500 to-red-600' },
  { id: 'compare', title: 'Compare', icon: Scale, color: 'from-gray-500 to-slate-600' },
];

export const Header: React.FC<HeaderProps> = ({ onSelectChart, onStartPresentation, onEditData, charts, onLoadPreset, isDark, setIsDark }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 mb-8 mx-6 mt-6 p-4 rounded-3xl glass sticky top-6 z-[60] shadow-xl transition-all duration-300 overflow-visible">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Cpu className="text-white w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight leading-none">
            <span className="text-gradient">AI Model Analysis</span>
          </h1>
          <a href="https://www.linkedin.com/in/k-karaszewski/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-primary transition-colors text-xs font-bold text-secondary mt-1">
            <span>Krzysztof Karaszewski</span>
          </a>
        </div>
      </div>
      
      <div className="flex-1" />
      
      <div className="flex items-center gap-2">
        <PresetManager currentCharts={charts} onLoadPreset={onLoadPreset} />

        <button 
          onClick={onStartPresentation}
          className="btn btn-ghost text-xs py-2 px-4 rounded-xl border-white/5 hover:bg-white dark:hover:bg-slate-800"
        >
          <Presentation className="w-4 h-4" />
          <span className="hidden sm:inline">Present</span>
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`btn btn-ghost text-xs py-2 px-4 rounded-xl border-white/5 transition-all duration-300 ${
              isOpen 
                ? 'bg-white dark:bg-slate-800 border-blue-500/50 shadow-md ring-1 ring-blue-500/20' 
                : 'hover:bg-white dark:hover:bg-slate-800'
            }`}
          >
            <Plus className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-45 text-blue-500' : ''}`} />
            <span className="hidden sm:inline">Add Analysis</span>
            <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
          </button>

          {isOpen && (
            <div className="absolute top-full right-0 mt-3 w-64 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-2xl z-[100] animate-in fade-in slide-in-from-bottom-4 border border-slate-200 dark:border-slate-800 p-1.5">
              <div className="grid grid-cols-1 gap-0.5">
                {ANALYSIS_TOOLS.map((tool) => (
                  <button
                    key={tool.id}
                    onClick={() => {
                      onSelectChart(tool.id, tool.title);
                      setIsOpen(false);
                    }}
                    className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group"
                  >
                    <div className={`p-1.5 rounded-lg bg-gradient-to-br ${tool.color} text-white shadow-sm group-hover:scale-105 transition-transform`}>
                      <tool.icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex flex-col items-start text-slate-900 dark:text-slate-100">
                      <span className="text-xs font-bold tracking-tight">{tool.title}</span>
                      <span className="text-[9px] text-slate-500 font-medium uppercase tracking-wider">{tool.id.replace('benchmark', '')} Model</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <button 
          onClick={onEditData}
          className="btn btn-ghost text-xs py-2 px-4 rounded-xl border-white/5 hover:bg-white dark:hover:bg-slate-800"
        >
          <Database className="w-4 h-4" />
          <span className="hidden sm:inline">Data</span>
        </button>
 
        <div className="w-px h-6 bg-slate-200 dark:bg-slate-800 mx-1" />
        
        <ThemeToggle isDark={isDark} setIsDark={setIsDark} />
      </div>
    </header>
  );
};



