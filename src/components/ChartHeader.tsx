import React, { useState, useEffect } from 'react';
import { Edit3, Maximize2, Copy, Download, Trash2 } from 'lucide-react';
import { ChartSettings } from '../types';

interface ChartHeaderProps {
  settings: ChartSettings;
  onUpdate: (id: string, updates: Partial<ChartSettings>) => void;
  onPresent?: (settings: ChartSettings) => void;
  onClone?: (settings: ChartSettings) => void;
  onExport: () => void;
  onRemove: (id: string) => void;
}

export const ChartHeader: React.FC<ChartHeaderProps> = ({
  settings,
  onUpdate,
  onPresent,
  onClone,
  onExport,
  onRemove
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(settings.customTitle);

  useEffect(() => {
    setTitle(settings.customTitle);
  }, [settings.customTitle]);

  const handleTitleSubmit = (e?: React.SyntheticEvent) => {
    e?.preventDefault();
    onUpdate(settings.id, { customTitle: title });
    setIsEditing(false);
  };

  return (
    <div className="flex items-center justify-between card-header cursor-move select-none shrink-0 px-6 pt-6">
      <div className="flex-1">
        {isEditing ? (
          <form onSubmit={handleTitleSubmit}>
            <input 
              autoFocus 
              value={title} 
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleTitleSubmit}
              className="bg-transparent border-b-2 border-accent-color outline-none font-bold text-lg w-full py-1"
            />
          </form>
        ) : (
          <div className="flex items-center gap-3">
            <h3 className="font-extrabold text-xl tracking-tight text-primary truncate max-w-[450px]">{settings.customTitle}</h3>
            <button 
              onClick={() => setIsEditing(true)}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 text-secondary hover:text-accent-color hover:bg-accent-color/10 rounded-lg"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
        
        <button onClick={() => onPresent?.(settings)} className="btn-icon hover:bg-slate-100 dark:hover:bg-slate-800 text-secondary hover:text-primary transition-colors" title="Expand Analysis">
          <Maximize2 className="w-4 h-4" />
        </button>
        
        <button onClick={() => onClone?.(settings)} className="btn-icon hover:bg-slate-100 dark:hover:bg-slate-800 text-secondary hover:text-primary transition-colors" title="Clone Chart">
          <Copy className="w-3.5 h-3.5" />
        </button>
        <button onClick={onExport} className="btn-icon hover:bg-slate-100 dark:hover:bg-slate-800 text-secondary hover:text-primary transition-colors" title="Export Image">
          <Download className="w-3.5 h-3.5" />
        </button>
        <div className="w-px h-4 bg-slate-200 dark:bg-slate-800 mx-1" />
        <button onClick={() => onRemove(settings.id)} className="btn-icon hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500 transition-colors" title="Remove Chart">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
