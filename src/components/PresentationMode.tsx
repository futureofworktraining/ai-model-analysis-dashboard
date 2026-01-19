import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Play, Pause, Presentation, MessageSquare, Download, Loader2 } from 'lucide-react';
import { ChartSettings, AIModel } from '../types';
import { ChartRenderer } from './ChartRenderer';
import { usePptxExport } from '../hooks/usePptxExport';

interface PresentationModeProps {
  charts: ChartSettings[];
  data: AIModel[];
  onClose: () => void;
  initialIndex?: number;
  isDark: boolean;
}

export const PresentationMode: React.FC<PresentationModeProps> = ({ charts, data, onClose, initialIndex = 0, isDark }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [exitingIndex, setExitingIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<'left' | 'right'>('right');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState({ current: 0, total: 0 });
  const autoplayRef = React.useRef<any>(null);

  const { generatePptx } = usePptxExport({ charts, data, isDark });

  const handleExportPptx = async () => {
    setIsExporting(true);
    setExportProgress({ current: 0, total: charts.length });
    try {
      await generatePptx((current, total) => {
        setExportProgress({ current, total });
      });
    } catch (error) {
      console.error('Failed to export PPTX:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const goNext = () => {
    if (exitingIndex !== null) return; // Prevent double trigger
    setDirection('right');
    setExitingIndex(currentIndex);
    setCurrentIndex((p) => (p + 1) % charts.length);
  };

  const goPrev = () => {
    if (exitingIndex !== null) return;
    setDirection('left');
    setExitingIndex(currentIndex);
    setCurrentIndex((p) => (p - 1 + charts.length) % charts.length);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' || e.key === ' ') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
      if (autoplayRef.current) clearInterval(autoplayRef.current);
    };
  }, [charts.length, onClose, currentIndex, exitingIndex]);

  useEffect(() => {
    if (isPlaying) {
      autoplayRef.current = setInterval(() => {
        goNext();
      }, 5000);
    } else if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
    }
    return () => { if (autoplayRef.current) clearInterval(autoplayRef.current); };
  }, [isPlaying, charts.length, currentIndex]);

  if (charts.length === 0) return null;

  const bgColor = isDark ? 'bg-slate-950' : 'bg-slate-50';
  const textColor = isDark ? 'text-white' : 'text-slate-900';
  const subTextColor = isDark ? 'text-blue-400' : 'text-blue-600';
  const cardBg = isDark ? 'bg-slate-900/80' : 'bg-white/60'; // Increased opacity for stacking
  const borderColor = isDark ? 'border-slate-800' : 'border-slate-200';

  const renderSlide = (index: number, isExiting: boolean) => {
    const chart = charts[index];
    const animationClass = isExiting 
      ? (direction === 'right' ? 'card-exit-left' : 'card-exit-right')
      : (direction === 'right' ? 'card-enter-right' : 'card-enter-left');

    // If it's the initial render (no exiting slide), we don't want an entrance animation for the first slide 
    // strictly speaking, unless checking for null exitingIndex. 
    // But consistency usually looks better. We can use a fade-in for initial.
    const finalAnimationClass = (exitingIndex === null && !isExiting && index === initialIndex && !isPlaying) 
        ? 'animate-in fade-in duration-700' 
        : animationClass;

    return (
      <div 
        key={`${chart.id}-${index}-${isExiting ? 'exit' : 'enter'}`}
        className={`absolute inset-0 w-full h-full flex px-10 pb-10 gap-10 ${finalAnimationClass}`}
        onAnimationEnd={() => {
          if (isExiting) {
            setExitingIndex(null);
          }
        }}
      >
        {/* Chart Card */}
        <div className={`flex-[3] ${cardBg} backdrop-blur-xl rounded-[48px] border ${borderColor} p-12 relative shadow-2xl flex items-center justify-center overflow-hidden`}>
           <ChartRenderer settings={chart} data={data} isPresentation={true} isDark={isDark} />
           
           {isPlaying && !isExiting && (
            <div className="absolute bottom-0 left-0 w-full h-1">
              <div className="h-full bg-blue-500/50 animate-[progress_5s_linear_infinite]" />
            </div>
           )}
        </div>

        {/* Comments Card */}
        {chart.comments && chart.comments.length > 0 && (
          <div className={`flex-1 ${cardBg} backdrop-blur-xl rounded-[48px] border ${borderColor} p-10 flex flex-col gap-8 shadow-2xl`}>
            <div className="flex items-center gap-3 border-b ${borderColor} pb-6">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <h3 className={`text-xl font-black ${textColor} tracking-tight`}>Highlights</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-4">
              <ul className="space-y-6">
                {chart.comments.map((comment, i) => (
                  <li key={i} className="flex gap-4 group">
                    <div className="mt-1.5 w-2 h-2 rounded-full bg-blue-500 shrink-0 shadow-[0_0_10px_#3b82f6]" />
                    <p className={`text-lg leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'} font-medium`}>
                      {comment.replace(/^[•\-\*]\s*/, '')}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    );
  };

  const activeChart = charts[currentIndex];

  return (
    <div className={`fixed inset-0 ${bgColor} z-[200] flex flex-col overflow-hidden`}>
      {/* Background Ambience */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
         <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,#3b82f6_0,transparent_50%)]" />
      </div>

      {/* Header */}
      <div className="flex items-center justify-between p-10 z-50 shrink-0">
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Presentation className="text-white w-6 h-6 fill-current" />
          </div>
          <div className="overflow-hidden">
            <span className={`${subTextColor} text-xs font-black uppercase tracking-[0.2em]`}>Live Analysis • {currentIndex + 1} of {charts.length}</span>
             {/* Title Animation Wrapper */}
             <div className="relative h-10 w-[600px]">
                {exitingIndex !== null && (
                    <h2 className={`absolute top-0 left-0 text-3xl font-black ${textColor} tracking-tight mt-1 transition-all duration-500 opacity-0 -translate-y-full`}>
                        {charts[exitingIndex].customTitle}
                    </h2>
                )}
                <h2 className={`absolute top-0 left-0 text-3xl font-black ${textColor} tracking-tight mt-1 animate-in slide-in-from-bottom-2 duration-500`}>
                    {activeChart.customTitle}
                </h2>
             </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all ${isPlaying ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : `${isDark ? 'bg-slate-900 text-slate-400' : 'bg-white text-slate-500'} border ${borderColor}`}`}
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
            <span>{isPlaying ? 'Auto-Playing' : 'Play Slides'}</span>
          </button>
          <button
            onClick={handleExportPptx}
            disabled={isExporting}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all ${isDark ? 'bg-slate-900 text-slate-400 hover:text-green-400' : 'bg-white text-slate-500 hover:text-green-600'} border ${borderColor} disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isExporting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Exporting {exportProgress.current}/{exportProgress.total}</span>
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                <span>Export PPTX</span>
              </>
            )}
          </button>
          <button onClick={onClose} className={`w-16 h-16 rounded-full ${isDark ? 'bg-slate-900 text-slate-400' : 'bg-white text-slate-500'} border ${borderColor} hover:text-blue-500 transition-all flex items-center justify-center group shadow-2xl`}>
            <X className="w-8 h-8 group-hover:rotate-90 transition-transform" />
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="flex-1 relative w-full h-full">
         {/* Render Exiting Slide */}
         {exitingIndex !== null && renderSlide(exitingIndex, true)}
         
         {/* Render Current Slide */}
         {renderSlide(currentIndex, false)}
      </div>

      {/* Navigation Controls */}
      <div className="absolute bottom-12 left-0 right-0 flex justify-center gap-10 z-50 pointer-events-none">
        <button onClick={goPrev} className={`pointer-events-auto w-20 h-20 rounded-full glass ${borderColor} ${textColor} hover:scale-110 active:scale-95 transition-all flex items-center justify-center shadow-2xl backdrop-blur-md`}>
          <ChevronLeft className="w-10 h-10" />
        </button>
        <button onClick={goNext} className="pointer-events-auto w-20 h-20 rounded-full bg-blue-600 border-blue-400 text-white hover:scale-110 active:scale-95 transition-all flex items-center justify-center shadow-2xl shadow-blue-500/20">
          <ChevronRight className="w-10 h-10" />
        </button>
      </div>

      {/* Hidden export containers for PPTX generation */}
      <div className="fixed -left-[9999px] -top-[9999px] opacity-0 pointer-events-none">
        {charts.map((chart) => (
          <div
            key={`export-${chart.id}`}
            id={`pptx-export-${chart.id}`}
            className={`${isDark ? 'bg-slate-900' : 'bg-white'}`}
            style={{ width: 1200, height: 675, padding: 24 }}
          >
            <ChartRenderer
              settings={chart}
              data={data}
              isPresentation={true}
              isDark={isDark}
              animate={false}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
