import React from 'react';
import { ChartSettings, AIModel } from '../types';
import { getVendorColor } from '../data/models';
import { ArrowRight, Trophy, DollarSign, Brain, Zap } from 'lucide-react';

interface ComparisonTableProps {
  settings: ChartSettings;
  data: AIModel[];
  isPresentation?: boolean;
  isDark: boolean;
  onUpdate?: (id: string, updates: Partial<ChartSettings>) => void;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({ settings, data, isPresentation = false, isDark, onUpdate: _onUpdate }) => {
  // Use selectedModels instead of comparing specific Model A/B
  const models = data.filter(m => settings.selectedModels.includes(m.id));

  // Scaled Styles
  const containerClass = isPresentation ? "gap-12 mb-12 pb-8" : "gap-4 mb-6 pb-4";
  const nameSize = isPresentation ? "text-4xl mb-4" : "text-lg mb-2";
  const vendorSize = isPresentation ? "text-xl tracking-widest mb-4" : "text-xs tracking-wider mb-2";
  const rowPadding = isPresentation ? "py-8 my-2 px-8" : "py-3 px-2";
  const iconSize = isPresentation ? "w-8 h-8" : "w-4 h-4";
  const labelSize = isPresentation ? "text-2xl" : "text-sm";
  const valueSize = isPresentation ? "text-3xl" : "text-base";
  const badgeSize = isPresentation ? "ml-4 text-sm px-3 py-1 bg-green-500 text-white rounded font-bold" : "ml-2 bg-green-500 text-white text-[10px] uppercase font-bold px-1.5 py-0.5 rounded shadow-sm";

  if (models.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-secondary opacity-60">
        <ArrowRight className={isPresentation ? "w-24 h-24 mb-8" : "w-12 h-12 mb-4"} />
        <p className={isPresentation ? "font-bold text-3xl" : "font-bold text-center"}>Select models to compare</p>
      </div>
    );
  }

  const isComparison = models.length > 1;

  const metrics = [
    { 
        id: 'score', 
        label: 'Intelligence Score', 
        icon: <Trophy className={`${iconSize} text-yellow-500`} />,
        format: (v: number) => v.toFixed(1),
        better: 'higher' as const
    },
    { 
        id: 'cost', 
        label: 'Cost / 1M Tokens', 
        icon: <DollarSign className={`${iconSize} text-green-500`} />, 
        format: (v: number) => `$${(v / 10).toFixed(2)}`,
        better: 'lower' as const
    },
    { 
        id: 'input', 
        label: 'Input Price', 
        icon: <Zap className={`${iconSize} text-blue-500`} />, 
        format: (v: number) => `$${v.toFixed(2)}`,
        better: 'lower' as const
    },
    { 
        id: 'output', 
        label: 'Output Price', 
        icon: <Zap className={`${iconSize} text-purple-500`} />, 
        format: (v: number) => `$${v.toFixed(2)}`,
        better: 'lower' as const
    },
    {
      id: 'reasoning',
      label: 'Reasoning',
      icon: <Brain className={`${iconSize} text-pink-500`} />,
      format: (v: any) => v ? 'Yes' : 'No',
      type: 'boolean'
    }
  ];

  const getWinnerValue = (metric: typeof metrics[0]) => {
      if (!isComparison) return null;
      if (metric.type === 'boolean') return null;

      const validValues = models
        .map(m => (m as any)[metric.id])
        .filter(v => typeof v === 'number') as number[];

      if (validValues.length === 0) return null;

      if (metric.better === 'higher') {
          return Math.max(...validValues);
      } else {
          return Math.min(...validValues);
      }
  };

  if (settings.orientation === 'horizontal') {
    return (
      <div className="w-full h-full overflow-hidden flex flex-col">
        <div className={`grid grid-cols-6 ${containerClass} border-b border-slate-100 dark:border-slate-800 font-bold text-[10px] uppercase tracking-wider text-secondary`}>
          <div className="col-span-1">Model</div>
          {metrics.map(metric => (
            <div key={metric.id} className="text-center flex flex-col items-center gap-1">
              {metric.icon}
              <span className="truncate w-full whitespace-nowrap px-1">{metric.label.replace(' Score', '').replace(' / 1M Tokens', '')}</span>
            </div>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {models.map(m => (
            <div key={m.id} className={`grid grid-cols-6 gap-2 border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors rounded-lg items-center ${rowPadding}`}>
              <div className="flex flex-col">
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: getVendorColor(m.vendor) }}></div>
                    <span className="font-black text-xs truncate">{m.name}</span>
                 </div>
                 <span className="text-[8px] text-secondary ml-4 leading-none uppercase">{m.vendor}</span>
              </div>
              {metrics.map(metric => {
                const val = (m as any)[metric.id];
                const winnerValue = getWinnerValue(metric);
                const isWinner = winnerValue !== null && val === winnerValue;

                return (
                  <div key={metric.id} className={`text-center font-mono font-bold flex flex-col items-center justify-center ${valueSize} ${isWinner ? (isDark ? 'text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.2)]' : 'text-green-600') : 'text-primary'}`}>
                    <span>{metric.format(val)}</span>
                    {isWinner && (
                      <span className={`${badgeSize} mt-0.5`}>WIN</span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Vertical Orientation (Default)
  const gridTemplate = `minmax(120px, 0.5fr) repeat(${models.length}, minmax(140px, 1fr))`;

  return (
    <div className="w-full h-full overflow-hidden flex flex-col">
        <div 
          className="grid gap-4 border-b border-slate-100 dark:border-white/10"
          style={{ 
            gridTemplateColumns: gridTemplate,
            marginBottom: isPresentation ? '3rem' : '1.5rem', 
            paddingBottom: isPresentation ? '2rem' : '1rem' 
          }}
        >
          <div className="col-span-1"></div> {/* Label col */}
          {models.map(m => (
            <div key={m.id} className="text-center">
              <div className={`inline-block rounded-full ${isPresentation ? 'w-6 h-6 mb-4' : 'w-3 h-3'}`} style={{ backgroundColor: getVendorColor(m.vendor) }}></div>
              <h3 className={`font-black leading-tight ${nameSize} ${isDark ? 'text-white' : 'text-slate-900'}`}>{m.name}</h3>
              <p className={`font-bold uppercase ${vendorSize} ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{m.vendor}</p>
            </div>
          ))}
       </div>

       <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
          {metrics.map(metric => {
             const winnerValue = getWinnerValue(metric);

             return (
               <div 
                  key={metric.id} 
                  className={`grid gap-4 border-b border-slate-50 dark:border-white/5 last:border-0 hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors rounded-lg ${rowPadding}`}
                  style={{ gridTemplateColumns: gridTemplate }}
               >
                  <div className={`flex items-center gap-4 font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'} ${labelSize}`}>
                    {metric.icon}
                    {metric.label}
                  </div>
                  {models.map(m => {
                    const val = (m as any)[metric.id];
                    const isWinner = winnerValue !== null && val === winnerValue;
                    return (
                        <div key={m.id} className={`text-center font-mono font-bold flex items-center justify-center ${valueSize} ${isWinner ? (isDark ? 'text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.2)]' : 'text-green-600') : 'text-primary'}`}>
                            {metric.format(val)}
                            {isWinner && (
                                <span className={badgeSize}>
                                    WIN
                                </span>
                            )}
                        </div>
                    );
                  })}
               </div>
             );
          })}
       </div>
    </div>
  );
};
