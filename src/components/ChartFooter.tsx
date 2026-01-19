import React, { useState } from 'react';
import { Settings2, Filter, Check, BarChart, AlignLeft, Eye, EyeOff, MessageSquare, Plus, X as CloseIcon, Trash2 } from 'lucide-react';
import { ChartSettings, AIModel } from '../types';
import { analysisTypes } from '../constants';

interface ChartFooterProps {
  settings: ChartSettings;
  data: AIModel[];
  onUpdate: (id: string, updates: Partial<ChartSettings>) => void;
}

export const ChartFooter: React.FC<ChartFooterProps> = ({ settings, data, onUpdate }) => {
  const [isFiltering, setIsFiltering] = useState(false);
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [commentInput, setCommentInput] = useState('');

  const handleToggleModel = (modelId: number) => {
    const next = settings.selectedModels.includes(modelId)
      ? settings.selectedModels.filter(id => id !== modelId)
      : [...settings.selectedModels, modelId];
    onUpdate(settings.id, { selectedModels: next });
  };

  const handleSelectAll = (filteredModels: AIModel[]) => {
    const filteredIds = filteredModels.map(m => m.id);
    const next = Array.from(new Set([...settings.selectedModels, ...filteredIds]));
    onUpdate(settings.id, { selectedModels: next });
  };

  const handleDeselectAll = (filteredModels: AIModel[]) => {
    const filteredIds = filteredModels.map(m => m.id);
    const next = settings.selectedModels.filter(id => !filteredIds.includes(id));
    onUpdate(settings.id, { selectedModels: next });
  };

  const handleAddComment = () => {
    if (!commentInput.trim()) return;
    const lines = commentInput.split('\n').filter(l => l.trim().length > 0);
    const formattedLines = lines.map(l => l.trim().startsWith('•') || l.trim().startsWith('-') || l.trim().startsWith('*') ? l.trim() : `• ${l.trim()}`);
    const newComments = [...(settings.comments || []), ...formattedLines];
    onUpdate(settings.id, { comments: newComments });
    setCommentInput('');
  };

  const removeComment = (index: number) => {
    const next = settings.comments?.filter((_, i) => i !== index);
    onUpdate(settings.id, { comments: next });
  };

  return (
    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-secondary shrink-0 px-2 pb-2">
        <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
              className="flex items-center gap-1 hover:text-accent-color transition-colors py-1 pl-1"
            >
              <Settings2 className="w-3 h-3" /> <span className="hidden xl:inline">{settings.type}</span>
            </button>

            <button 
              onClick={() => setIsCommentsOpen(!isCommentsOpen)}
              className={`flex items-center gap-1 hover:text-accent-color transition-colors py-1 pl-1 ${settings.comments?.length ? 'text-accent-color' : ''}`}
              title="Add Comments"
            >
              <MessageSquare className="w-3 h-3" /> <span className="hidden xl:inline">Comments ({settings.comments?.length || 0})</span>
            </button>

            {/* Orientation Toggle */}
            {(settings.type === 'intelligence' || settings.type === 'benchmarkcost' || settings.type === 'efficiency' || settings.type === 'combined' || settings.type === 'pricing' || settings.type === 'compare') && (
              <div className="p-0.5 flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => onUpdate(settings.id, { orientation: 'vertical' })}
                  className={`p-1 rounded-md transition-all ${settings.orientation === 'vertical' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                  title="Vertical Layout"
                >
                  <BarChart className="w-3.5 h-3.5 rotate-90" />
                </button>
                <button
                  onClick={() => onUpdate(settings.id, { orientation: 'horizontal' })}
                  className={`p-1 rounded-md transition-all ${settings.orientation === 'horizontal' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                  title="Horizontal Layout"
                >
                   <AlignLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {settings.type.startsWith('quadrant') && (
                <div className="flex items-center gap-3 border-l border-slate-200 dark:border-slate-800 ml-2 pl-4">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] opacity-60">Score:</span>
                    <input
                      type="number"
                      value={settings.quadrantScoreThreshold ?? 50}
                      onChange={(e) => onUpdate(settings.id, { quadrantScoreThreshold: Number(e.target.value) })}
                      className="w-10 bg-slate-100 dark:bg-slate-800 rounded px-1.5 py-0.5 outline-none text-center focus:ring-1 focus:ring-blue-500/50 transition-all font-mono"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] opacity-60">Cost:</span>
                    <input
                      type="number"
                      value={settings.quadrantCostThreshold ?? 300}
                      onChange={(e) => onUpdate(settings.id, { quadrantCostThreshold: Number(e.target.value) })}
                      className="w-14 bg-slate-100 dark:bg-slate-800 rounded px-1.5 py-0.5 outline-none text-center focus:ring-1 focus:ring-blue-500/50 transition-all font-mono"
                    />
                  </div>
                  <button
                    onClick={() => onUpdate(settings.id, { showThresholds: !settings.showThresholds })}
                    className={`p-1.5 rounded-lg transition-all ${settings.showThresholds !== false ? 'bg-blue-600/10 text-blue-600' : 'text-slate-400 hover:bg-slate-100'}`}
                    title="Toggle Threshold Lines"
                  >
                    {settings.showThresholds !== false ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  </button>
                </div>
            )}

            {(settings.type.startsWith('quadrant') || settings.type === 'scatter' || settings.type === 'efficiency' || settings.type === 'combined') && (
              <div className="flex items-center gap-1.5 border-l border-slate-200 dark:border-slate-800 ml-2 pl-4">
                <span className="text-[9px] opacity-60">Dot Size:</span>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={settings.dotSize ?? 8}
                  onChange={(e) => onUpdate(settings.id, { dotSize: Number(e.target.value) })}
                  className="w-10 bg-slate-100 dark:bg-slate-800 rounded px-1.5 py-0.5 outline-none text-center focus:ring-1 focus:ring-blue-500/50 transition-all font-mono"
                />
              </div>
            )}
            
            {isTypeDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsTypeDropdownOpen(false)} />
                <div className="absolute bottom-12 left-4 w-48 glass rounded-xl border border-border-color p-2 z-50 animate-in zoom-in-95 origin-bottom-left shadow-xl">
                  {analysisTypes.map(t => (
                    <button 
                      key={t.value} 
                      onClick={() => {
                        onUpdate(settings.id, { type: t.value });
                        setIsTypeDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors flex items-center justify-between ${settings.type === t.value ? 'text-accent-color font-bold' : ''}`}
                    >
                      {t.label} {settings.type === t.value && <Check className="w-3 h-3" />}
                    </button>
                  ))}
                </div>
              </>
            )}

            {isCommentsOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsCommentsOpen(false)} />
                <div className="absolute bottom-12 left-4 w-80 glass rounded-xl border border-border-color p-4 z-50 animate-in zoom-in-95 origin-bottom-left shadow-2xl flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase tracking-widest text-primary">Slide Comments (Bullet Points Only)</h4>
                    <button onClick={() => setIsCommentsOpen(false)} className="text-secondary hover:text-primary"><CloseIcon className="w-3 h-3" /></button>
                  </div>
                  
                  <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
                    {settings.comments && settings.comments.length > 0 ? (
                      settings.comments.map((c, i) => (
                        <div key={i} className="flex gap-2 group/item items-start">
                          <p className="text-[11px] text-secondary leading-relaxed flex-1 lowercase first-letter:uppercase">{c}</p>
                          <button 
                            onClick={() => removeComment(i)}
                            className="opacity-0 group-hover/item:opacity-100 p-0.5 rounded hover:bg-red-500/10 text-red-500 transition-all"
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] text-secondary italic opacity-50 py-2">No comments added yet.</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 pt-2 border-t border-border-color">
                    <textarea
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Type a comment... (auto-bulleted)"
                      className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-border-color rounded-lg px-3 py-2 text-[11px] outline-none focus:ring-1 focus:ring-accent-color min-h-[60px] resize-none"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleAddComment();
                        }
                      }}
                    />
                    <button 
                      onClick={handleAddComment}
                      disabled={!commentInput.trim()}
                      className="w-full bg-accent-color text-white py-2 rounded-lg text-[10px] font-bold hover:bg-accent-color/90 disabled:opacity-50 flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Plus className="w-3 h-3" /> Add Item
                    </button>
                  </div>
                </div>
              </>
            )}
        </div>

        <div className="flex items-center gap-2">
            {settings.type !== 'compare' && (
              <button 
                  onClick={() => setIsFiltering(!isFiltering)}
                  className="flex items-center gap-1 hover:text-accent-color transition-colors py-1"
              >
                  <Filter className="w-3 h-3" />
                  <span className="hidden xl:inline">{settings.selectedModels.length} Models</span>
              </button>
            )}
            {settings.type === 'compare' && (
              <div className="flex items-center gap-2">
                  <select 
                    value={settings.compareModelA || ''} 
                    onChange={(e) => onUpdate(settings.id, { compareModelA: Number(e.target.value) })}
                    className="bg-transparent text-right outline-none w-20 truncate hover:text-primary transition-colors cursor-pointer"
                  >
                    <option value="">Model A</option>
                    {data.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                  <span>vs</span>
                  <select 
                    value={settings.compareModelB || ''} 
                    onChange={(e) => onUpdate(settings.id, { compareModelB: Number(e.target.value) })}
                    className="bg-transparent outline-none w-20 truncate hover:text-primary transition-colors cursor-pointer"
                  >
                    <option value="">Model B</option>
                    {data.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
              </div>
            )}
        </div>

          {isFiltering && (
            <>
              <div className="fixed inset-0 z-[40]" onClick={() => setIsFiltering(false)} />
              <div className="absolute bottom-12 right-4 w-64 glass rounded-xl border border-border-color p-3 z-50 animate-in zoom-in-95 origin-bottom-right shadow-2xl">
                <input 
                  type="text" 
                  placeholder="Filter models..." 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-border-color rounded-lg px-3 py-1.5 mb-2 focus:ring-1 focus:ring-accent-color outline-none text-xs"
                />
                
                <div className="flex items-center justify-between px-1 mb-2 shrink-0">
                  <button 
                    onClick={() => {
                      const filtered = data.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));
                      handleSelectAll(filtered);
                    }}
                    className="text-[9px] text-blue-500 hover:text-blue-600 font-black uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    Select All
                  </button>
                  <button 
                    onClick={() => {
                      const filtered = data.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));
                      handleDeselectAll(filtered);
                    }}
                    className="text-[9px] text-red-500 hover:text-red-600 font-black uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    Deselect All
                  </button>
                </div>

                <div className="max-h-60 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                  {data.filter(m => m.name.toLowerCase().includes(search.toLowerCase())).map(m => (
                    <button 
                      key={m.id} 
                      onClick={() => handleToggleModel(m.id)}
                      className={`w-full text-left px-2 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-white/5 transition-colors flex items-center justify-between ${settings.selectedModels.includes(m.id) ? 'text-accent-color' : 'opacity-40'}`}
                    >
                      <span className="truncate text-xs font-semibold">{m.name}</span>
                      {settings.selectedModels.includes(m.id) && <Check className="w-3 h-3" />}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
    </div>
  );
};
