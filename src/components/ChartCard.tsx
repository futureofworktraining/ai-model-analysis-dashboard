import React, { useState } from 'react';
import { Trash2, Edit3, Maximize2, Settings2, Filter, Check, Download, Copy, BarChart, AlignLeft, Eye, EyeOff, MessageSquare, Plus, SlidersHorizontal, MoreHorizontal, X as CloseIcon } from 'lucide-react';
import { ChartSettings, AIModel } from '../types';
import { ChartRenderer } from './ChartRenderer';
import { ExportPreviewModal } from './ExportPreviewModal';

interface ChartCardProps {
  settings: ChartSettings;
  data: AIModel[];
  onRemove: (id: string) => void;
  onUpdate: (id: string, updates: Partial<ChartSettings>) => void;
  onPresent?: (settings: ChartSettings) => void;
  onClone?: (settings: ChartSettings) => void;
  isDark: boolean;
}

export const ChartCard: React.FC<ChartCardProps> = ({ settings, data, onRemove, onUpdate, onPresent, onClone, isDark }) => {
  if (!settings || !settings.type) {
    return (
      <div className="card h-full flex items-center justify-center p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl">
        <div className="text-red-500 text-center">
          <p className="font-bold">Error: Invalid Chart Settings</p>
          <button onClick={() => onRemove(settings?.id || 'unknown')} className="text-xs underline mt-2">Remove</button>
        </div>
      </div>
    );
  }

  const [isEditing, setIsEditing] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [title, setTitle] = useState(settings.customTitle);
  const [search, setSearch] = useState('');
  const [commentInput, setCommentInput] = useState('');
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [isHeaderMenuOpen, setIsHeaderMenuOpen] = useState(false);
  
  const isNarrow = (settings.colSpan || 1) < 3;

  React.useEffect(() => {
    setTitle(settings.customTitle);
  }, [settings.customTitle]);

  const analysisTypes = [
    { value: 'intelligence', label: 'Intelligence Score Ranking' },
    { value: 'benchmarkcost', label: 'Benchmark Cost (Cost Index)' },
    { value: 'combined', label: 'Cost vs Intelligence (Dual Axis)' },
    { value: 'scatter', label: 'Intelligence Score vs Total Cost (Value Map)' },
    { value: 'efficiency', label: 'Cost Efficiency Ranking (Cost per Intelligence Point)' },
    { value: 'reasoning', label: 'Reasoning Premium: Intelligence Boost vs Cost Increase' },
    { value: 'pricing', label: 'API Pricing: Input vs Output Costs' },
    { value: 'quadrant', label: 'Value Quadrant Matrix (All Models)' },
    { value: 'quadrant-best', label: 'Best Value Models (High Intelligence, Low Cost)' },
    { value: 'quadrant-premium', label: 'Premium Models (High Intelligence, High Cost)' },
    { value: 'quadrant-budget', label: 'Budget Models (Low Intelligence, Low Cost)' },
    { value: 'quadrant-avoid', label: 'Avoid Models (Low Intelligence, High Cost)' },
    { value: 'compare', label: 'Model Comparison Tool' }
  ];

  /* eslint-disable react-hooks/exhaustive-deps */
  const [showExportPreview, setShowExportPreview] = useState(false);
  const [exportImage, setExportImage] = useState('');
  const [exportConfig, setExportConfig] = useState<{ w: number, h: number } | null>(null);
  const exportResolverRef = React.useRef<() => void>(null);

  const handleExport = async (w: number = settings.colSpan || 2, h: number = settings.rowSpan || 1) => {
    // If not already exporting, or if requesting different size
    setExportConfig({ w, h });
    
    return new Promise<void>((resolve) => {
       // @ts-ignore
       exportResolverRef.current = resolve;
    });
  };

  React.useEffect(() => {
    if (exportConfig) {
       // Give React and Chart.js time to render the hidden chart
       const timer = setTimeout(() => {
          const container = document.getElementById(`export-container-${settings.id}`);
          const canvas = container?.querySelector('canvas');
          
          if (canvas) {
             // But we might want to add padding relative to this large size.
             // Base unit 600px -> padding 40px seems fine.
             
             const padding = 40;
             const headerHeight = 80;
             const footerHeight = 80;
             
             const chartWidth = canvas.width;
             const chartHeight = canvas.height;
             
             const tempCanvas = document.createElement('canvas');
             tempCanvas.width = chartWidth + (padding * 2);
             tempCanvas.height = chartHeight + headerHeight + footerHeight + (padding * 2);
             
             const ctx = tempCanvas.getContext('2d');
             if (ctx) {
                // Background
                ctx.fillStyle = isDark ? '#0f172a' : '#ffffff';
                ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
                
                // Title
                ctx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
                ctx.font = `bold 32px "Inter", system-ui, sans-serif`;
                ctx.textAlign = 'left';
                ctx.fillText(settings.customTitle, padding, padding + 40);

                // Chart
                const chartX = padding;
                const chartY = padding + headerHeight;
                ctx.drawImage(canvas, chartX, chartY, chartWidth, chartHeight);
                
                // Footer
                const footerY = chartY + chartHeight + 40;
                
                // Source - Smaller and bottom left
                ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
                ctx.font = `16px "Inter", system-ui, sans-serif`;
                ctx.textAlign = 'left';
                ctx.fillText('Source: artificialanalysis.ai', padding, footerY + 30);
                
                // Load LinkedIn Logo
                const liLogo = new Image();
                liLogo.crossOrigin = 'anonymous'; // critical for canvas export
                // Official LinkedIn Logo "In"
                liLogo.src = 'https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png';
                
                // We use a small inline promise to wait for image if needed, but since we are in a timeout, 
                // it might be cleaner to just handle it. However, the safe way is:
                liLogo.onload = () => {
                    // Author
                    ctx.textAlign = 'right';
                    ctx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
                    ctx.font = `bold 24px "Inter", system-ui, sans-serif`;
                    ctx.fillText('Krzysztof Karaszewski', tempCanvas.width - padding, footerY + 10);
                    
                    // LinkedIn Link + Logo
                    const linkText = 'linkedin.com/in/k-karaszewski';
                    ctx.fillStyle = isDark ? '#60a5fa' : '#3b82f6';
                    ctx.font = `18px "Inter", system-ui, sans-serif`;
                    const linkWidth = ctx.measureText(linkText).width;
                    const linkX = tempCanvas.width - padding;
                    const linkY = footerY + 36;
                    
                    ctx.fillText(linkText, linkX, linkY);
                    
                    // Draw Logo to the left of the text
                    // text ends at linkX. it starts at linkX - linkWidth.
                    // Logo should be before that.
                    const iconSize = 24;
                    ctx.drawImage(liLogo, linkX - linkWidth - iconSize - 8, linkY - 18, iconSize, iconSize);

                    setExportImage(tempCanvas.toDataURL('image/jpeg', 0.95));
                    setShowExportPreview(true);
                    
                    if (exportResolverRef.current) {
                        exportResolverRef.current();
                        // @ts-ignore
                        exportResolverRef.current = null;
                    }
                };
             }
          }
       }, 600); // 600ms safety delay for Chart.js animation/render

       return () => clearTimeout(timer);
    }
  }, [exportConfig, isDark]);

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

  const handleTitleSubmit = (e?: React.SyntheticEvent) => {
    e?.preventDefault();
    onUpdate(settings.id, { customTitle: title });
    setIsEditing(false);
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

  const colSpanMap: Record<number, string> = { 1: 'xl:col-span-1', 2: 'xl:col-span-2', 3: 'xl:col-span-3', 4: 'xl:col-span-4', 5: 'xl:col-span-5', 6: 'xl:col-span-6' };
  const rowSpanMap: Record<number, string> = { 1: 'row-span-1', 2: 'row-span-2' };
  
  const [editingCommentIndex, setEditingCommentIndex] = useState<number | null>(null);
  const [editingCommentValue, setEditingCommentValue] = useState('');

  const handleStartEdit = (index: number) => {
    const comment = settings.comments?.[index] || '';
    setEditingCommentIndex(index);
    // Remove the bullet point for editing comfort
    setEditingCommentValue(comment.replace(/^[•\-*]\s*/, ''));
  };

  const handleSaveEdit = () => {
    if (editingCommentIndex === null) return;
    
    // If empty, user probably wants to delete or just cancel? 
    // Let's assume standard behavior: if empty, delete.
    if (!editingCommentValue.trim()) {
       removeComment(editingCommentIndex);
    } else {
       const newComments = [...(settings.comments || [])];
       const val = editingCommentValue.trim();
       // Enforce bullet point styling
       newComments[editingCommentIndex] = val.startsWith('•') || val.startsWith('-') ? val : `• ${val}`;
       onUpdate(settings.id, { comments: newComments });
    }
    setEditingCommentIndex(null);
  };

  const filterButtonRef = React.useRef<HTMLButtonElement>(null);
  const filterDropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        isFiltering &&
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(event.target as Node) &&
        filterButtonRef.current &&
        !filterButtonRef.current.contains(event.target as Node)
      ) {
        setIsFiltering(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isFiltering]);
  
  return (
    <div className={`card flex flex-col gap-4 group h-full ${colSpanMap[settings.colSpan || 1]} ${rowSpanMap[settings.rowSpan || 1]}`}>
      {/* Header */}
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
          {isNarrow ? (
             <div className="relative">
                <button 
                  onClick={() => setIsHeaderMenuOpen(!isHeaderMenuOpen)} 
                  className="btn-icon hover:bg-slate-100 dark:hover:bg-slate-800 text-secondary hover:text-primary transition-colors"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
                {isHeaderMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsHeaderMenuOpen(false)} />
                    <div className="absolute top-8 right-0 w-32 glass rounded-xl border border-border-color p-1 z-50 animate-in zoom-in-95 origin-top-right shadow-xl flex flex-col gap-0.5">
                        <button onClick={() => { onPresent?.(settings); setIsHeaderMenuOpen(false); }} className="flex items-center gap-2 w-full text-left px-2 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-white/5 text-xs font-semibold text-secondary hover:text-primary transition-colors">
                           <Maximize2 className="w-3.5 h-3.5" /> Expand
                        </button>
                        <button onClick={() => { onClone?.(settings); setIsHeaderMenuOpen(false); }} className="flex items-center gap-2 w-full text-left px-2 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-white/5 text-xs font-semibold text-secondary hover:text-primary transition-colors">
                           <Copy className="w-3.5 h-3.5" /> Clone
                        </button>
                        <button onClick={() => { handleExport(settings.colSpan || 1, settings.rowSpan || 1); setIsHeaderMenuOpen(false); }} className="flex items-center gap-2 w-full text-left px-2 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-white/5 text-xs font-semibold text-secondary hover:text-primary transition-colors">
                           <Download className="w-3.5 h-3.5" /> Export
                        </button>
                        <div className="h-px bg-slate-200 dark:bg-slate-800 my-0.5" />
                        <button onClick={() => { onRemove(settings.id); setIsHeaderMenuOpen(false); }} className="flex items-center gap-2 w-full text-left px-2 py-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-semibold text-red-500 transition-colors">
                           <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                    </div>
                  </>
                )}
             </div>
          ) : (
             <>
                <button onClick={() => onPresent?.(settings)} className="btn-icon hover:bg-slate-100 dark:hover:bg-slate-800 text-secondary hover:text-primary transition-colors" title="Expand Analysis">
                    <Maximize2 className="w-4 h-4" />
                </button>
                
                <button onClick={() => onClone?.(settings)} className="btn-icon hover:bg-slate-100 dark:hover:bg-slate-800 text-secondary hover:text-primary transition-colors" title="Clone Chart">
                    <Copy className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleExport(settings.colSpan || 1, settings.rowSpan || 1)} className="btn-icon hover:bg-slate-100 dark:hover:bg-slate-800 text-secondary hover:text-primary transition-colors" title="Export Image">
                    <Download className="w-3.5 h-3.5" />
                </button>
                <div className="w-px h-4 bg-slate-200 dark:bg-slate-800 mx-1" />
                <button onClick={() => onRemove(settings.id)} className="btn-icon hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500 transition-colors" title="Remove Chart">
                    <Trash2 className="w-3.5 h-3.5" />
                </button>
             </>
          )}
        </div>
      </div>

      {/* Main Chart Area - Occupy available space */}
      <div 
        id={`chart-box-${settings.id}`} 
        className="flex-1 w-full relative min-h-0 overflow-hidden"
      >
        <div className="absolute inset-0">
            <ChartRenderer settings={settings} data={data} isDark={isDark} onUpdate={onUpdate} />
        </div>
      </div>

      {/* Footer Controls */}
      <div className="flex flex-wrap items-center justify-between gap-y-2 text-[10px] font-bold uppercase tracking-widest text-secondary shrink-0 px-2 pb-2">
        <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
              className="flex items-center gap-1 hover:text-accent-color transition-colors py-1 pl-1"
            >
              <Settings2 className="w-3 h-3" /> 
              {!isNarrow && (
                <span className="truncate max-w-[150px]">
                    {analysisTypes.find(t => t.value === settings.type)?.label || settings.type}
                </span>
              )}
            </button>

            <button 
              onClick={() => setIsCommentsOpen(!isCommentsOpen)}
              className={`flex items-center gap-1 hover:text-accent-color transition-colors py-1 pl-1 ${settings.comments?.length ? 'text-accent-color' : ''}`}
              title="Add Comments"
            >
              <MessageSquare className="w-3 h-3" /> 
              {!isNarrow && <span>Comments ({settings.comments?.length || 0})</span>}
            </button>

            {/* Dynamic Controls Section */}
            {(() => {
              const hasCheckableTypes = ['intelligence', 'benchmarkcost', 'efficiency', 'combined', 'pricing', 'compare'].includes(settings.type || '');
              const hasQuadrant = (settings.type || '').startsWith('quadrant');
              const hasScatter = (settings.type || '').startsWith('quadrant') || settings.type === 'scatter';
              
              const ControlsContent = () => (
                <>
                  {/* Orientation Toggle */}
                  {hasCheckableTypes && (
                    <div className={`${isNarrow ? 'w-full mb-1.5 pb-1.5 border-b border-border-color' : ''}`}>
                      <div className={`flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 ${isNarrow ? 'w-full' : ''}`}>
                        <button
                          onClick={() => onUpdate(settings.id, { orientation: 'vertical' })}
                          className={`flex items-center justify-center gap-1.5 p-1 rounded-md transition-all ${settings.orientation === 'vertical' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'} ${isNarrow ? 'flex-1' : ''}`}
                          title="Vertical Layout"
                        >
                          <BarChart className="w-3.5 h-3.5 rotate-90" />
                        </button>
                        <button
                          onClick={() => onUpdate(settings.id, { orientation: 'horizontal' })}
                          className={`flex items-center justify-center gap-1.5 p-1 rounded-md transition-all ${settings.orientation === 'horizontal' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'} ${isNarrow ? 'flex-1' : ''}`}
                          title="Horizontal Layout"
                        >
                           <AlignLeft className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {hasQuadrant && (
                      <div className={`${isNarrow ? 'w-full pb-1.5 border-b border-border-color mb-1.5 space-y-1.5' : 'flex items-center gap-3 border-l border-slate-200 dark:border-slate-800 ml-2 pl-4'}`}>
                        {isNarrow && <p className="text-[9px] uppercase font-bold text-secondary">Thresholds</p>}
                        <div className={`flex ${isNarrow ? 'w-full gap-2' : 'items-center gap-1.5'}`}>
                          <span className="text-[9px] opacity-60 whitespace-nowrap">Score:</span>
                          <input
                            type="number"
                            value={settings.quadrantScoreThreshold ?? 50}
                            onChange={(e) => onUpdate(settings.id, { quadrantScoreThreshold: Number(e.target.value) })}
                            className={`${isNarrow ? 'flex-1 min-w-0' : 'w-10'} bg-slate-100 dark:bg-slate-800 rounded px-1.5 py-0.5 outline-none text-center focus:ring-1 focus:ring-blue-500/50 transition-all font-mono`}
                          />
                        </div>
                        <div className={`flex ${isNarrow ? 'w-full gap-2' : 'items-center gap-1.5'}`}>
                          <span className="text-[9px] opacity-60 whitespace-nowrap">Cost:</span>
                          <input
                            type="number"
                            value={settings.quadrantCostThreshold ?? 300}
                            onChange={(e) => onUpdate(settings.id, { quadrantCostThreshold: Number(e.target.value) })}
                            className={`${isNarrow ? 'flex-1 min-w-0' : 'w-14'} bg-slate-100 dark:bg-slate-800 rounded px-1.5 py-0.5 outline-none text-center focus:ring-1 focus:ring-blue-500/50 transition-all font-mono`}
                          />
                        </div>
                        <button
                          onClick={() => onUpdate(settings.id, { showThresholds: !settings.showThresholds })}
                          className={`${isNarrow ? 'w-full flex items-center justify-center gap-2 py-1 mt-1 border text-[10px]' : 'p-1.5'} rounded-lg transition-all ${settings.showThresholds !== false ? (isNarrow ? 'bg-blue-600/10 text-blue-600 border-blue-600/20' : 'bg-blue-600/10 text-blue-600') : (isNarrow ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-transparent' : 'text-slate-400 hover:bg-slate-100')}`}
                          title="Toggle Threshold Lines"
                        >
                          {settings.showThresholds !== false ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          {isNarrow && <span>{settings.showThresholds !== false ? 'Hide Lines' : 'Show Lines'}</span>}
                        </button>
                      </div>
                  )}

                  {hasScatter && (
                    <div className={`${isNarrow ? 'w-full' : 'flex items-center gap-1.5 border-l border-slate-200 dark:border-slate-800 ml-2 pl-4'}`}>
                      <div className={`flex ${isNarrow ? 'items-center justify-between' : 'items-center gap-1.5'}`}>
                        <span className="text-[9px] opacity-60 whitespace-nowrap">Dot Size:</span>
                        <input
                          type="number"
                          min="1"
                          max="20"
                          value={settings.dotSize ?? 8}
                          onChange={(e) => onUpdate(settings.id, { dotSize: Number(e.target.value) })}
                          className="w-10 bg-slate-100 dark:bg-slate-800 rounded px-1.5 py-0.5 outline-none text-center focus:ring-1 focus:ring-blue-500/50 transition-all font-mono"
                        />
                      </div>
                    </div>
                  )}
                </>
              );

              if (!hasCheckableTypes && !hasQuadrant && !hasScatter) return null;

              if (isNarrow) {
                return (
                  <>
                    <button 
                      onClick={() => setIsOptionsOpen(!isOptionsOpen)}
                      className={`flex items-center gap-1 hover:text-accent-color transition-colors py-1 pl-1 ml-2 ${isOptionsOpen ? 'text-accent-color' : ''}`}
                      title="Display Options"
                    >
                      <SlidersHorizontal className="w-3 h-3" />
                      <span className="hidden sm:inline">Options</span>
                    </button>
                    {isOptionsOpen && (
                      <>
                         <div className="fixed inset-0 z-40" onClick={() => setIsOptionsOpen(false)} />
                         <div className="absolute bottom-12 left-4 w-44 glass rounded-xl border border-border-color p-2 z-50 animate-in zoom-in-95 origin-bottom-left shadow-xl flex flex-col items-start gap-1">
                            <h4 className="text-[9px] font-bold text-primary mb-1 uppercase tracking-wider">Display Settings</h4>
                            <ControlsContent />
                         </div>
                      </>
                    )}
                  </>
                );
              }

              return <ControlsContent />;
            })()}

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
                      <span className="truncate">{t.label}</span> {settings.type === t.value && <Check className="w-3 h-3 flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              </>
            )}

            {isCommentsOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsCommentsOpen(false)} />
                <div className="absolute bottom-12 left-4 w-80 glass rounded-xl border border-border-color p-4 z-50 animate-in zoom-in-95 origin-bottom-left shadow-2xl flex flex-col gap-3">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-bold text-primary">Slide Comments</h4>
                    <button onClick={() => setIsCommentsOpen(false)} className="text-secondary hover:text-primary"><CloseIcon className="w-4 h-4" /></button>
                  </div>
                  
                  <div className="space-y-3 max-h-52 overflow-y-auto custom-scrollbar pr-1 mb-2">
                    {settings.comments && settings.comments.length > 0 ? (
                      settings.comments.map((c, i) => (
                        <div key={i} className={`flex gap-2 group/item items-start bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg ${editingCommentIndex === i ? 'ring-2 ring-blue-500/20' : ''}`}>
                          {editingCommentIndex === i ? (
                             <div className="flex items-center gap-2 flex-1 min-w-0">
                                <input 
                                    autoFocus
                                    className="flex-1 bg-white dark:bg-slate-900 border border-blue-500 rounded px-2 py-1 text-xs outline-none min-w-0"
                                    value={editingCommentValue}
                                    onChange={e => setEditingCommentValue(e.target.value)}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter') handleSaveEdit();
                                        if (e.key === 'Escape') setEditingCommentIndex(null);
                                    }}
                                />
                                <button onClick={handleSaveEdit} className="text-blue-600 hover:text-blue-700 p-1"><Check className="w-3.5 h-3.5" /></button>
                             </div>
                          ) : (
                             <>
                                <p 
                                    className="text-xs text-secondary leading-relaxed flex-1 cursor-pointer hover:text-primary transition-colors"
                                    onClick={() => handleStartEdit(i)}
                                    title="Click to edit"
                                >
                                    {c}
                                </p>
                                <div className="flex opacity-0 group-hover/item:opacity-100 transition-opacity">
                                    <button 
                                        onClick={() => handleStartEdit(i)}
                                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 transition-all"
                                    >
                                        <Edit3 className="w-3 h-3" />
                                    </button>
                                    <button 
                                        onClick={() => removeComment(i)}
                                        className="p-1 rounded hover:bg-red-500/10 text-red-500 transition-all"
                                    >
                                        <Trash2 className="w-3 h-3" />
                                    </button>
                                </div>
                             </>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center py-6 text-center opacity-50">
                          <MessageSquare className="w-8 h-8 mb-2 text-slate-300" />
                          <p className="text-xs text-secondary italic">No comments yet</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 pt-3 border-t border-border-color">
                    <textarea
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Add a note..."
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all min-h-[70px] resize-none placeholder:text-slate-400"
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
                      className="w-full bg-blue-600 text-white py-2 rounded-lg text-xs font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Comment
                    </button>
                  </div>
                </div>
              </>
            )}
        </div>

        <div className="flex items-center gap-2">
            {/* Model Selection Filter - Unified for all chart types */}
            <button 
                ref={filterButtonRef}
                onClick={() => setIsFiltering(!isFiltering)}
                className="flex items-center gap-1 hover:text-accent-color transition-colors py-1"
            >
                <Filter className="w-3 h-3" />
                {!isNarrow && <span>{settings.selectedModels.length} Models</span>}
            </button>
        </div>

            {isFiltering && (
            <>
              {/* Removed fixed backdrop in favor of document click listener in useEffect */}
              <div 
                ref={filterDropdownRef}
                className="absolute bottom-12 right-4 w-64 glass rounded-xl border border-border-color p-3 z-50 animate-in zoom-in-95 origin-bottom-right shadow-2xl"
              >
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
      <ExportPreviewModal 
        isOpen={showExportPreview}
        onClose={() => {
            setShowExportPreview(false);
            setExportConfig(null);
        }}
        imageUrl={exportImage}
        fileName={`${settings.customTitle.replace(/\s+/g, '_')}_export.jpg`}
        onRegenerate={handleExport}
        currentGridSize={exportConfig || { w: settings.colSpan || 1, h: settings.rowSpan || 1 }}
      />
      
      {/* Hidden Export Container */}
      {exportConfig && (
        <div 
            id={`export-container-${settings.id}`}
            style={{ 
                position: 'fixed', 
                top: -9999, 
                left: -9999, 
                width: exportConfig.w * 600, 
                height: exportConfig.h * 400,
                zIndex: -50,
                opacity: 0,
                pointerEvents: 'none'
            }}
        >
            <ChartRenderer 
                settings={settings} 
                data={data} 
                isDark={isDark} 
                animate={false}
                onUpdate={onUpdate}
            />
        </div>
      )}
    </div>
  );
};
