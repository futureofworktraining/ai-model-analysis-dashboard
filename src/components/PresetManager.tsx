import React, { useState, useRef, useEffect } from 'react';
import { Save, FolderOpen, Trash2, X, Plus } from 'lucide-react';
import { ChartSettings, DashboardPreset } from '../types';

interface PresetManagerProps {
  currentCharts: ChartSettings[];
  onLoadPreset: (charts: ChartSettings[]) => void;
}

export const PresetManager: React.FC<PresetManagerProps> = ({ currentCharts, onLoadPreset }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [presets, setPresets] = useState<DashboardPreset[]>(() => {
    try {
      const saved = localStorage.getItem('aiModelAnalysis_presets');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Failed to parse presets', e);
      return [];
    }
  });
  const [newPresetName, setNewPresetName] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('aiModelAnalysis_presets', JSON.stringify(presets));
  }, [presets]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleSave = () => {
    if (!newPresetName.trim()) return;
    
    const newPreset: DashboardPreset = {
      id: Date.now().toString(),
      name: newPresetName.trim(),
      charts: JSON.parse(JSON.stringify(currentCharts)), // Deep clone
      createdAt: Date.now(),
    };
    
    setPresets([newPreset, ...presets]);
    setNewPresetName('');
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPresets(presets.filter(p => p.id !== id));
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`btn btn-ghost text-xs py-2 px-4 rounded-xl border-white/5 transition-all duration-300 ${
          isOpen 
            ? 'bg-white dark:bg-slate-800 border-indigo-500/50 shadow-md ring-1 ring-indigo-500/20' 
            : 'hover:bg-white dark:hover:bg-slate-800'
        }`}
      >
        <FolderOpen className="w-4 h-4" />
        <span className="hidden sm:inline">Presets</span>
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-3 w-80 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-2xl z-[100] animate-in fade-in slide-in-from-bottom-4 border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-black uppercase tracking-widest text-secondary">Saved Layouts</h4>
            <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-secondary">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                placeholder="Preset name..."
                className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold"
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              />
              <button
                onClick={handleSave}
                disabled={!newPresetName.trim()}
                className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-1.5 pr-1">
              {presets.length === 0 ? (
                <div className="text-center py-6 text-secondary/40">
                  <Save className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  <p className="text-[10px] uppercase font-bold tracking-wider">No presets saved yet</p>
                </div>
              ) : (
                presets.map((preset) => (
                  <div
                    key={preset.id}
                    onClick={() => {
                      onLoadPreset(preset.charts);
                      setIsOpen(false);
                    }}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold truncate pr-2">{preset.name}</span>
                      <span className="text-[9px] text-secondary font-mono opacity-50">
                        {preset.charts.length} Charts • {new Date(preset.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <button
                      onClick={(e) => handleDelete(preset.id, e)}
                      className="p-1.5 text-secondary hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
