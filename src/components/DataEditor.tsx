import React, { useState } from 'react';
import ReactJson from 'react-json-view';
import { X, Search, Save, RotateCcw, Check, Info, Database, Plus, Code, Table, ChevronDown } from 'lucide-react';
import { AIModel } from '../types';
import { defaultModels, getVendorLogo } from '../data/models';

interface DataEditorProps {
  models: AIModel[];
  onUpdate: (models: AIModel[]) => void;
  onClose: () => void;
}

type ViewMode = 'table' | 'add' | 'bulk';

export const DataEditor: React.FC<DataEditorProps> = ({ models, onUpdate, onClose }) => {
  const [localModels, setLocalModels] = useState<AIModel[]>(models);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  // Add Model Form State
  const [newModel, setNewModel] = useState<Partial<AIModel>>({
    name: '',
    vendor: '',
    score: undefined,
    cost: undefined,
    reasoning: false,
    cpp: undefined,
    input: undefined,
    output: undefined
  });
  const [providerDropdownOpen, setProviderDropdownOpen] = useState(false);

  // Get unique providers from existing models and default list
  const availableProviders = Array.from(new Set([
    ...['OpenAI', 'Google', 'Anthropic', 'Meta', 'Mistral', 'xAI', 'DeepSeek', 'NVIDIA', 'Moonshot', 'Z.AI'],
    ...localModels.map(m => m.vendor)
  ])).sort();

  const filteredProviders = availableProviders.filter(p =>
    p.toLowerCase().includes((newModel.vendor || '').toLowerCase())
  );

  const handleFieldChange = (id: number, field: keyof AIModel, value: string | number | boolean) => {
    setLocalModels(prev => prev.map(m => m.id === id ? { ...m, [field]: value } : m));
  };

  const filtered = localModels.filter(m => 
    m.name.toLowerCase().includes(search.toLowerCase()) || 
    m.vendor.toLowerCase().includes(search.toLowerCase())
  );



  const handleAddModel = () => {
    if (!newModel.name) return;
    const model: AIModel = {
      id: Math.max(0, ...localModels.map(m => m.id)) + 1,
      name: newModel.name || 'New Model',
      vendor: newModel.vendor || 'Other',
      score: newModel.score || 0,
      cost: newModel.cost || 0,
      reasoning: !!newModel.reasoning,
      cpp: newModel.cpp || 0,
      input: newModel.input || 0,
      output: newModel.output || 0
    };
    setLocalModels([model, ...localModels]);
    setViewMode('table');
    setNewModel({ name: '', vendor: '', score: undefined, cost: undefined, reasoning: false, cpp: undefined, input: undefined, output: undefined });
    setProviderDropdownOpen(false);
  };

  const switchMode = (mode: ViewMode) => {
    setViewMode(mode);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative w-full max-w-6xl h-[90vh] max-h-[90vh] overflow-hidden rounded-[32px] flex flex-col shadow-[0_32px_128px_-16px_rgba(0,0,0,0.5)] border border-white/10 bg-white dark:bg-slate-900 transition-all duration-300">
        <div className="px-10 py-8 border-b border-white/5 flex items-center justify-between bg-gradient-to-r from-blue-600/10 to-transparent shrink-0">
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Database className="text-white w-7 h-7" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-primary tracking-tight">Intelligence Data Editor</h2>
              <div className="flex gap-3 mt-2">
                <button 
                  onClick={() => switchMode('table')} 
                  className={`px-4 py-2 rounded-lg border flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.1em] transition-all
                    ${viewMode === 'table' 
                      ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' 
                      : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-secondary hover:border-blue-500/50 hover:text-primary'}`}
                >
                  <Table className="w-4 h-4" /> View Data
                </button>
                <button 
                  onClick={() => switchMode('add')} 
                  className={`px-4 py-2 rounded-lg border flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.1em] transition-all
                    ${viewMode === 'add' 
                      ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' 
                      : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-secondary hover:border-blue-500/50 hover:text-primary'}`}
                >
                  <Plus className="w-4 h-4" /> Add Model
                </button>
                <button 
                  onClick={() => switchMode('bulk')} 
                  className={`px-4 py-2 rounded-lg border flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.1em] transition-all
                    ${viewMode === 'bulk' 
                      ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' 
                      : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-secondary hover:border-blue-500/50 hover:text-primary'}`}
                >
                  <Code className="w-4 h-4" /> Bulk JSON
                </button>
              </div>
            </div>
          </div>
          <button 
            data-testid="close-editor"
            onClick={onClose} 
            className="w-12 h-12 flex items-center justify-center bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-all hover:rotate-90 border border-black/10 dark:border-white/10"
          >
            <X className="w-7 h-7" />
          </button>
        </div>

        {viewMode === 'table' && (
          <div className="px-10 py-5 bg-slate-50 dark:bg-slate-900/60 border-b border-white/5 flex flex-wrap gap-6 items-center shrink-0">
            <div className="relative flex-1 min-w-[300px]">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary opacity-40" />
              <input 
                type="text" placeholder="Search models or providers..." value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-white/5 rounded-xl py-4 pl-12 pr-6 focus:ring-2 focus:ring-blue-500/20 outline-none font-bold text-base transition-all shadow-inner"
              />
            </div>
            <div className="flex gap-4">
              <button onClick={() => setLocalModels(defaultModels)} className="btn btn-ghost px-8 py-3 bg-white dark:bg-slate-950 shadow-sm border-slate-200 dark:border-white/5">
                <RotateCcw className="w-5 h-5" /> Reset
              </button>
              <button onClick={() => { onUpdate(localModels); onClose(); }} className="btn btn-primary px-10 py-3 text-lg">
                <Save className="w-5 h-5" /> Save changes
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-hidden px-10 py-6 flex flex-col">
          {viewMode === 'table' && (
            <div className="flex-1 overflow-auto custom-scrollbar">
              <table className="min-w-full text-left">
                <thead>
                  <tr className="text-secondary text-[10px] uppercase tracking-[0.25em] font-black border-b border-slate-100 dark:border-white/5 sticky top-0 bg-white dark:bg-slate-900 z-10">
                    <th className="pb-6 px-4">Model & Identity</th>
                    <th className="pb-6 px-4">Provider</th>
                    <th className="pb-6 px-4 w-36 text-center">Score</th>
                    <th className="pb-6 px-4 w-36 text-center">Cost</th>
                    <th className="pb-6 px-4 w-28 text-center">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {filtered.map(m => (
                    <tr key={m.id} className="group hover:bg-blue-500/[0.02] transition-all duration-200">
                      <td className="py-5 px-4">
                         <span className="font-bold text-primary block text-lg leading-tight group-hover:text-blue-600 transition-colors tracking-tight">{m.name}</span>
                      </td>
                      <td className="py-5 px-4">
                        <div className="inline-flex items-center gap-3 px-3 py-1.5 rounded-lg bg-slate-100/50 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                          <img 
                            src={getVendorLogo(m.vendor)} 
                            alt={m.vendor} 
                            className="w-4 h-4 object-contain filter dark:brightness-110"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${m.vendor}`;
                            }}
                          />
                          <span className="text-secondary font-bold text-[10px] uppercase tracking-wider">{m.vendor}</span>
                        </div>
                      </td>
                      <td className="py-5 px-4">
                        <input 
                          type="number" value={m.score} onChange={(e) => handleFieldChange(m.id, 'score', parseFloat(e.target.value) || 0)}
                          className="w-full bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2 text-center font-black text-blue-600 text-xl outline-none focus:ring-2 focus:ring-blue-500/50 transition-all border border-slate-200 dark:border-transparent focus:border-blue-500/20"
                        />
                      </td>
                      <td className="py-5 px-4">
                        <input 
                          type="number" value={m.cost} onChange={(e) => handleFieldChange(m.id, 'cost', parseFloat(e.target.value) || 0)}
                          className="w-full bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2 text-center font-black text-slate-700 dark:text-slate-300 text-xl outline-none focus:ring-2 focus:ring-slate-500/50 transition-all border border-slate-200 dark:border-transparent focus:border-slate-500/20"
                        />
                      </td>
                      <td className="py-5 px-4 text-center">
                        <button 
                          onClick={() => handleFieldChange(m.id, 'reasoning', !m.reasoning)}
                          className={`w-9 h-9 mx-auto rounded-lg border-2 flex items-center justify-center transition-all duration-300 ${m.reasoning ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20' : 'border-slate-200 dark:border-white/10 text-transparent opacity-40 hover:opacity-100'}`}
                        >
                          <Check className={`w-5 h-5 stroke-[4px] transition-transform duration-300 ${m.reasoning ? 'scale-100' : 'scale-0'}`} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {viewMode === 'add' && (
            <div className="max-w-3xl mx-auto w-full py-4 animate-in fade-in slide-in-from-bottom-4 flex-1 overflow-auto custom-scrollbar px-1">
              <div className="grid grid-cols-2 gap-4 pb-6">
                <div className="col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary mb-1.5 block">Model Name</label>
                  <input
                    type="text" placeholder="e.g. GPT-6 Turbo" value={newModel.name} onChange={(e) => setNewModel({...newModel, name: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 font-bold text-base outline-none focus:ring-2 focus:ring-blue-500/30 transition-all border border-slate-200 dark:border-white/10 placeholder:text-gray-400 dark:placeholder:text-gray-600"
                  />
                </div>
                <div className="col-span-2 relative">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary mb-1.5 block">Provider</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. OpenAI"
                      value={newModel.vendor || ''}
                      onChange={(e) => {
                        setNewModel({...newModel, vendor: e.target.value});
                        setProviderDropdownOpen(true);
                      }}
                      onFocus={() => setProviderDropdownOpen(true)}
                      onBlur={() => setTimeout(() => setProviderDropdownOpen(false), 150)}
                      className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 pr-10 font-bold text-base outline-none focus:ring-2 focus:ring-blue-500/30 transition-all border border-slate-200 dark:border-white/10 text-primary placeholder:text-gray-400 dark:placeholder:text-gray-600"
                    />
                    <ChevronDown className={`absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 transition-transform duration-200 ${providerDropdownOpen ? 'rotate-180' : ''}`} />
                  </div>
                  {providerDropdownOpen && filteredProviders.length > 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-white/10 shadow-xl overflow-hidden">
                      <div className="max-h-48 overflow-auto custom-scrollbar">
                        {filteredProviders.map(provider => (
                          <button
                            key={provider}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setNewModel({...newModel, vendor: provider});
                              setProviderDropdownOpen(false);
                            }}
                            className="w-full px-4 py-2.5 text-left flex items-center gap-3 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
                          >
                            <img
                              src={getVendorLogo(provider)}
                              alt={provider}
                              className="w-5 h-5 object-contain"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${provider}`;
                              }}
                            />
                            <span className="font-semibold text-primary text-sm">{provider}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary mb-1.5 block">Intelligence Score</label>
                  <input
                    type="number"
                    placeholder="50"
                    value={newModel.score ?? ''}
                    onChange={(e) => setNewModel({...newModel, score: e.target.value ? parseFloat(e.target.value) : undefined})}
                    className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 font-bold text-base outline-none focus:ring-2 focus:ring-blue-500/30 transition-all border border-slate-200 dark:border-white/10 placeholder:text-gray-400 dark:placeholder:text-gray-600"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary mb-1.5 block">Benchmark Cost</label>
                  <input
                    type="number"
                    placeholder="100"
                    value={newModel.cost ?? ''}
                    onChange={(e) => setNewModel({...newModel, cost: e.target.value ? parseFloat(e.target.value) : undefined})}
                    className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 font-bold text-base outline-none focus:ring-2 focus:ring-blue-500/30 transition-all border border-slate-200 dark:border-white/10 placeholder:text-gray-400 dark:placeholder:text-gray-600"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary mb-1.5 block">Input Price ($/1M)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={newModel.input ?? ''}
                    onChange={(e) => setNewModel({...newModel, input: e.target.value ? parseFloat(e.target.value) : undefined})}
                    className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 font-bold text-base outline-none focus:ring-2 focus:ring-blue-500/30 transition-all border border-slate-200 dark:border-white/10 placeholder:text-gray-400 dark:placeholder:text-gray-600"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary mb-1.5 block">Output Price ($/1M)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={newModel.output ?? ''}
                    onChange={(e) => setNewModel({...newModel, output: e.target.value ? parseFloat(e.target.value) : undefined})}
                    className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3 font-bold text-base outline-none focus:ring-2 focus:ring-blue-500/30 transition-all border border-slate-200 dark:border-white/10 placeholder:text-gray-400 dark:placeholder:text-gray-600"
                  />
                </div>
                <div className="flex items-center gap-5 pt-1 col-span-2">
                  <button 
                    onClick={() => setNewModel({...newModel, reasoning: !newModel.reasoning})}
                    className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center transition-all duration-300 ${newModel.reasoning ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/30' : 'border-slate-200 dark:border-white/10 text-transparent opacity-40 hover:opacity-100 bg-slate-50 dark:bg-slate-800'}`}
                  >
                    <Check className={`w-5 h-5 stroke-[4px] transition-transform duration-300 ${newModel.reasoning ? 'scale-100' : 'scale-0'}`} />
                  </button>
                  <span className="font-bold text-primary text-sm">Reasoning Model?</span>
                </div>
              </div>
              <button onClick={handleAddModel} disabled={!newModel.name} className="w-full btn btn-primary py-4 text-lg disabled:opacity-50 rounded-xl shadow-xl">
                <Plus className="w-5 h-5" /> Add Model to Database
              </button>
            </div>
          )}

          {viewMode === 'bulk' && (
             <div className="flex-1 flex flex-col gap-6 animate-in fade-in overflow-hidden">
              <div className="flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-xl text-blue-500 ring-1 ring-blue-500/20">
                    <Code className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-primary uppercase tracking-[0.2em] text-[11px]">JSON Browser</h3>
                    <p className="text-[10px] text-secondary font-bold opacity-60">Interactive Data Explorer</p>
                  </div>
                </div>
              </div>
              
              <div className="flex-1 min-h-0 bg-slate-900 dark:bg-black/40 rounded-[24px] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col group focus-within:ring-2 focus-within:ring-blue-500/30 transition-all">
                 <div className="flex bg-slate-800/80 dark:bg-white/5 px-6 py-3 border-b border-white/5 items-center justify-between shrink-0">

                    <span className="text-[10px] font-mono text-white/40 tracking-[0.2em] uppercase font-bold">models.json</span>
                 </div>
                 <div className="flex-1 overflow-auto p-6 bg-[#1e1e1e]">
                    <ReactJson 
                        src={localModels}
                        theme="ocean"
                        onEdit={(edit) => setLocalModels(edit.updated_src as AIModel[])}
                        onAdd={(add) => setLocalModels(add.updated_src as AIModel[])}
                        onDelete={(del) => setLocalModels(del.updated_src as AIModel[])}
                        displayDataTypes={false}
                        enableClipboard={true}
                        style={{ fontFamily: 'monospace', fontSize: '14px', background: 'transparent' }}
                    />
                 </div>
              </div>
              
              <button 
                onClick={() => {
                   onUpdate(localModels);
                   onClose();
                }}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-5 text-xl rounded-2xl shadow-[0_20px_40px_-10px_rgba(37,99,235,0.4)] flex items-center justify-center gap-3 transition-all hover:-translate-y-0.5 active:scale-[0.98] shrink-0"
              >
                <Check className="w-7 h-7 stroke-[3px]" /> Pulse Database Update
              </button>
            </div>
          )}
        </div>

        <div className="px-10 py-5 bg-gradient-to-r from-blue-600/5 to-transparent border-t border-white/5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 text-secondary text-[11px] font-black uppercase tracking-widest opacity-70">
            <Info className="w-4 h-4 text-blue-500" />
            <span>Relative Intelligence Scores • I/O Costs per 1M Tokens</span>
          </div>
        </div>
      </div>
    </div>
  );
};
