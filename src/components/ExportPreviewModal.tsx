import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { X, Download, Image as ImageIcon } from 'lucide-react';

interface ExportPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  fileName: string;
  onRegenerate: (w: number, h: number) => Promise<void>;
  currentGridSize: { w: number, h: number };
}

export const ExportPreviewModal: React.FC<ExportPreviewModalProps> = ({ 
  isOpen, 
  onClose, 
  imageUrl, 
  fileName,
  onRegenerate,
  currentGridSize
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [localW, setLocalW] = useState(currentGridSize.w);
  const [localH, setLocalH] = useState(currentGridSize.h);

  React.useEffect(() => {
    if (isOpen) {
        setLocalW(currentGridSize.w);
        setLocalH(currentGridSize.h);
    }
  }, [isOpen, currentGridSize.w, currentGridSize.h]);

  if (!isOpen) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.download = fileName;
    link.href = imageUrl;
    link.click();
  };

  const handleApplySize = async () => {
    setIsGenerating(true);
    await onRegenerate(localW, localH);
    setIsGenerating(false);
  };

  const content = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={onClose} />
      
      <div className="bg-white dark:bg-slate-900 rounded-[24px] shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden relative border border-white/10 animate-in zoom-in-95 duration-200 scale-100">
        
        {/* Header */}
        <div className="px-8 py-5 border-b border-border-color flex justify-between items-center bg-white dark:bg-slate-900 z-10 relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-primary tracking-tight">Export Chart</h2>
              <p className="text-xs text-secondary font-medium">Full HD Resolution • Custom Aspect Ratio</p>
            </div>
          </div>
          <button onClick={onClose} className="btn-icon w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-secondary transition-colors flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Main Content (Preview) */}
        <div className="flex-1 overflow-auto bg-slate-100 dark:bg-slate-950/50 p-8 flex items-center justify-center relative">
          
          {/* Transparency Grid Background */}
          <div className="absolute inset-0 opacity-5 pointer-events-none" 
               style={{ backgroundImage: 'radial-gradient(#64748b 1px, transparent 1px)', backgroundSize: '20px 20px' }} 
          />

          <div className="relative shadow-2xl rounded-xl overflow-hidden transition-all duration-300 group">
             {isGenerating && (
                <div className="absolute inset-0 bg-white/50 dark:bg-black/50 backdrop-blur-sm z-20 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-3 animate-pulse">
                        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                        <span className="font-bold text-sm text-primary shadow-sm bg-white/80 dark:bg-black/80 px-3 py-1 rounded-full">Generating {localW}x{localH}...</span>
                    </div>
                </div>
             )}
             <img src={imageUrl} alt="Export Preview" className={`max-w-full h-auto max-h-[60vh] object-contain block transition-opacity ${isGenerating ? 'opacity-50' : 'opacity-100'}`} />
          </div>
        </div>
        
        {/* Footer */}
        <div className="px-8 py-5 border-t border-border-color bg-white dark:bg-slate-900 flex justify-between items-center gap-6 z-10 relative">
          
          {/* Size Controls */}
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-3 border-r border-slate-200 dark:border-slate-800 pr-4">
                <span className="text-xs uppercase font-bold text-secondary tracking-wider">Aspect Ratio (Grid Units)</span>
                <div className="flex items-center gap-2">
                    <div className="flex flex-col gap-0.5">
                        <label className="text-[9px] text-secondary font-bold uppercase">Rows (H)</label>
                        <input 
                            type="number" 
                            min="1" 
                            max="6" 
                            value={localH}
                            onChange={(e) => setLocalH(Number(e.target.value))}
                            className="w-16 bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-blue-500 rounded px-2 py-1 text-sm font-bold text-center outline-none"
                        />
                    </div>
                    <span className="text-secondary opacity-50 relative top-2">×</span>
                    <div className="flex flex-col gap-0.5">
                        <label className="text-[9px] text-secondary font-bold uppercase">Cols (W)</label>
                        <input 
                            type="number" 
                            min="1" 
                            max="8" 
                            value={localW}
                            onChange={(e) => setLocalW(Number(e.target.value))}
                            className="w-16 bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-blue-500 rounded px-2 py-1 text-sm font-bold text-center outline-none"
                        />
                    </div>
                </div>
                <button 
                    onClick={handleApplySize}
                    disabled={isGenerating || (localW === currentGridSize.w && localH === currentGridSize.h)}
                    className="ml-2 px-3 py-1.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-lg disabled:opacity-50 hover:opacity-90 transition-opacity"
                >
                    Apply Resize
                </button>
             </div>
             <p className="text-xs text-secondary hidden lg:block">
                Controls the grid dimensions for the export (1 Grid Unit ≈ 400x350px)
             </p>
          </div>

          <div className="flex gap-3">
            <button onClick={onClose} className="btn btn-ghost px-6">
              Cancel
            </button>
            <button onClick={handleDownload} className="btn btn-primary shadow-xl shadow-blue-500/20 px-4 py-2 text-sm">
              <Download className="w-4 h-4 mr-2" />
              Download JPEG
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return ReactDOM.createPortal(content, document.body);
};
