import React, { useState, useEffect } from 'react';
import { Responsive as ResponsiveGridLayout } from 'react-grid-layout';
import { useContainerWidth } from './hooks/useContainerWidth';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

import { Header } from './components/Header';
import { ChartCard } from './components/ChartCard';
import { PresentationMode } from './components/PresentationMode';
import { DataEditor } from './components/DataEditor';
import { ChartSettings, AIModel } from './types';
import { defaultModels } from './data/models';
import { BarChart3, AlertTriangle } from 'lucide-react';

const DEFAULT_CHARTS: ChartSettings[] = [
  { id: '1', type: 'intelligence', customTitle: 'Intelligence Leaderboard', orientation: 'vertical', selectedModels: defaultModels.map(m => m.id), colSpan: 2, rowSpan: 2 },
  { id: '2', type: 'benchmarkcost', customTitle: 'Benchmark Cost Index', orientation: 'vertical', selectedModels: defaultModels.map(m => m.id), colSpan: 2, rowSpan: 2 },
];

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: any }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] p-8 text-center text-slate-800 dark:text-slate-200">
           <AlertTriangle className="w-16 h-16 text-red-500 mb-6" />
           <h2 className="text-2xl font-bold mb-4">Something went wrong</h2>
           <p className="mb-6 opacity-70">The dashboard encountered a critical error.</p>
           <pre className="text-xs bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 p-4 rounded-lg mb-8 overflow-auto max-w-2xl w-full text-left font-mono border border-red-200 dark:border-red-800/30">
             {this.state.error?.toString()}
             {this.state.error?.stack && `\n\n${this.state.error.stack}`}
           </pre>
           <button onClick={() => { localStorage.clear(); window.location.reload(); }} className="px-6 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-500/20">
             Clear Data & Reset App
           </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  const { width, containerRef } = useContainerWidth();
  
  // Safe State Initialization
  const [charts, setCharts] = useState<ChartSettings[]>(() => {
    try {
      const saved = localStorage.getItem('aiModelAnalysis_charts');
      const parsed = saved ? JSON.parse(saved) : null;
      // Basic validation to ensure it's an array
      return Array.isArray(parsed) ? parsed : DEFAULT_CHARTS;
    } catch (e) {
      console.error("Failed to load charts from local storage", e);
      return DEFAULT_CHARTS;
    }
  });

  const [models, setModels] = useState<AIModel[]>(() => {
    try {
      const saved = localStorage.getItem('aiModelAnalysis_models');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultModels;
    } catch (e) {
      console.error("Failed to load models", e);
      return defaultModels;
    }
  });

  const [isPresenting, setIsPresenting] = useState(false);
  const [presIndex, setPresIndex] = useState(0);
  const [isEditingData, setIsEditingData] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  // RGL State
  const isDraggable = true;
  
  useEffect(() => {
    localStorage.setItem('aiModelAnalysis_charts', JSON.stringify(charts));
    localStorage.setItem('aiModelAnalysis_models', JSON.stringify(models));
  }, [charts, models]);

  const handleAddChart = (type: string, title: string) => {
    const newChart: ChartSettings = { 
      id: Date.now().toString(), 
      type, 
      customTitle: title, 
      orientation: 'vertical', 
      selectedModels: models.map(m => m.id),
      colSpan: 2,
      rowSpan: 2 
    };

    if (type === 'compare' && models.length >= 2) {
      newChart.compareModelA = models[0].id;
      newChart.compareModelB = models[1].id;
    }

    setCharts([...charts, newChart]);
  };

  const handlePresentChart = (settings: ChartSettings) => {
    const index = charts.findIndex(c => c.id === settings.id);
    setPresIndex(index >= 0 ? index : 0);
    setIsPresenting(true);
  };

  const handleCloneChart = (settings: ChartSettings) => {
    const newChart = { ...settings, id: Date.now().toString(), customTitle: `${settings.customTitle} (Copy)` };
    setCharts([...charts, newChart]);
  };

  // Generate RGL Layout
  const generateLayout = (): any[] => {
    return charts.map((chart, i) => ({
      i: chart.id,
      x: chart.gridX !== undefined ? chart.gridX : (i % 2) * 2,
      y: chart.gridY !== undefined ? chart.gridY : Math.floor(i / 2) * 2,
      w: chart.colSpan || 2,
      h: chart.rowSpan || 2,
      minW: 1, minH: 1, maxW: 5, maxH: 4
    }));
  };

  const onLayoutChange = (layout: any[]) => {
    // We only want to update state if the dimensions actually changed to avoid loop
    const newCharts = charts.map(chart => {
      const l = layout.find(item => item.i === chart.id);
      if (l) {
        return {
          ...chart,
          colSpan: l.w,
          rowSpan: l.h,
          gridX: l.x,
          gridY: l.y
        };
      }
      return chart;
    });

    const hasChanged = newCharts.some((n, i) => 
      n.colSpan !== charts[i].colSpan || 
      n.rowSpan !== charts[i].rowSpan ||
      n.gridX !== charts[i].gridX ||
      n.gridY !== charts[i].gridY
    );
    
    if (hasChanged) {
      setCharts(newCharts);
    }
  };

  // Bypass TS checks for RGL due to type definition issues
  const Grid: any = ResponsiveGridLayout;

  return (
    <ErrorBoundary>
      <div className="min-h-screen pb-20">
        <Header 
          onSelectChart={handleAddChart} 
          onStartPresentation={() => { setPresIndex(0); setIsPresenting(true); }}
          onEditData={() => setIsEditingData(true)}
          charts={charts}
          onLoadPreset={setCharts}
          isDark={isDark}
          setIsDark={setIsDark}
        />
        <main className="max-w-[2200px] mx-auto px-6">
          {charts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-40 glass rounded-[48px] border border-dashed border-slate-300 dark:border-slate-700/50">
              <BarChart3 className="w-24 h-24 text-blue-500 mb-8 opacity-20" />
              <h2 className="text-4xl font-black text-secondary tracking-tight">No Active Analyzes</h2>
              <p className="text-secondary/60 mt-2 text-lg font-medium opacity-0 group-hover:opacity-100 transition-opacity">Select an analysis type from the toolbar above to get started</p>
            </div>
          ) : (
            <div ref={containerRef as any} className="w-full">
              <Grid
                className="layout"
                layouts={{ lg: generateLayout() }}
                breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
                cols={{ lg: 5, md: 4, sm: 2, xs: 1, xxs: 1 }}
                rowHeight={200}
                width={width}
                onLayoutChange={(layout: any) => onLayoutChange(layout)} 
                isDraggable={isDraggable}
                isResizable={true}
                useCSSTransforms={true}
                compactType="vertical"
                margin={[32, 32]}
                draggableHandle=".drag-handle, .card-header"
              >
                {charts.map(c => (
                  <div key={c.id}>
                    <div className="h-full">
                      <ChartCard 
                        settings={c} 
                        data={models} 
                        onRemove={(id) => setCharts(charts.filter(x => x.id !== id))} 
                        onUpdate={(id, up) => setCharts(charts.map(x => x.id === id ? { ...x, ...up } : x))} 
                        onPresent={handlePresentChart} 
                        onClone={handleCloneChart}
                        isDark={isDark}
                      />
                    </div>
                  </div>
                ))}
              </Grid>
            </div>
          )}
        </main>
        {isPresenting && <PresentationMode charts={charts} data={models} initialIndex={presIndex} onClose={() => setIsPresenting(false)} isDark={isDark} />}
        {isEditingData && <DataEditor models={models} onUpdate={setModels} onClose={() => setIsEditingData(false)} />}
      </div>
    </ErrorBoundary>
  );
}
export default App;
