import { useMemo } from 'react';
import { ChartOptions, ChartData } from 'chart.js';
import { ChartSettings, AIModel } from '../types';
import { getVendorColor } from '../data/models';
import { getReasoningPairs } from '../utils/analysis';
import * as format from '../utils/chartFormatters';

export const useChartConfig = (settings: ChartSettings, data: AIModel[], isDark: boolean, isPresentation?: boolean) => {
  
  return useMemo(() => {
    const filteredModels = data.filter(m => settings.selectedModels.includes(m.id));
    const isHorizontal = settings.orientation === 'horizontal';
    
    // Premium Presentation Look in Dark Mode
    // We use the same high-contrast text for both standard and presentation in dark mode for consistency
    const labelColor = isDark ? '#f1f5f9' : '#475569';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.06)';
    const fontMain = { 
      family: "'Outfit', sans-serif", 
      size: isPresentation ? 16 : 12, 
      weight: 'bold' as const 
    };

    let chartType: 'bar' | 'scatter' | 'line' = 'bar';
    let chartData: ChartData = { labels: [], datasets: [] };
    let chartOptions: ChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 20, right: 30, bottom: 10, left: 10 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : '#ffffff',
          titleColor: isDark ? '#f8fafc' : '#0f172a',
          bodyColor: isDark ? '#cbd5e1' : '#475569',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#e2e8f0',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 12,
          titleFont: { family: "'Outfit', sans-serif", size: 14, weight: 'bold' },
          bodyFont: { family: "'Inter', sans-serif", size: 13 },
          boxPadding: 6,
          usePointStyle: true
        },
        datalabels: {
          anchor: 'end',
          align: isHorizontal ? 'right' : 'top',
          color: labelColor,
          font: { family: "'Outfit', sans-serif", weight: 'bold', size: 11 },
          offset: 4,
          padding: 4
        }
      },
      scales: {
        x: {
          grid: { color: gridColor, drawTicks: false },
          ticks: { 
            color: labelColor, 
            font: (context: any) => {
              const width = context.chart.width;
              return {
                family: "'Outfit', sans-serif",
                size: width < 600 ? 10 : 12, // Responsive font size
                weight: 'bold'
              };
            },
            padding: 8,
            autoSkip: false, // Try to show all
            maxRotation: 45,
            minRotation: 0, // Allow horizontal if it fits
            callback: function(this: any, val: any) {
              return this.getLabelForValue(val);
            }
          }
        },
        y: {
          grid: { color: gridColor, drawTicks: false },
          ticks: { color: labelColor, font: fontMain, padding: 8 }
        }
      }
    } as any;

    if (settings.type === 'intelligence' || settings.type === 'benchmarkcost') {
      const isCost = settings.type === 'benchmarkcost';
      const sorted = [...filteredModels].sort((a, b) => isCost ? a.cost - b.cost : b.score - a.score);
      chartData = {
        labels: sorted.map(m => m.name),
        datasets: [{
          label: isCost ? 'Cost Index' : 'Intelligence Score',
          data: sorted.map(m => isCost ? m.cost : m.score),
          backgroundColor: sorted.map(m => getVendorColor(m.vendor)),
          borderRadius: 10,
          maxBarThickness: 150
        }]
      };
      chartOptions.indexAxis = isHorizontal ? 'y' : 'x';
      if (isCost && chartOptions.plugins?.datalabels) {
        (chartOptions.plugins as any).datalabels.formatter = format.formatCurrency;
      }
    } else if (settings.type === 'pricing') {
      const sorted = [...filteredModels].sort((a, b) => (a.input + a.output) - (b.input + b.output));
      chartData = {
        labels: sorted.map(m => m.name),
        datasets: [
          { label: 'Input $/M', data: sorted.map(m => m.input), backgroundColor: '#3b82f6aa', borderRadius: 6 },
          { label: 'Output $/M', data: sorted.map(m => m.output), backgroundColor: '#3b82f6', borderRadius: 6 }
        ]
      };
      chartOptions.indexAxis = isHorizontal ? 'y' : 'x';
      chartOptions.plugins!.legend = { display: true, position: 'top', labels: { color: labelColor, font: fontMain } };
    } else if (settings.type === 'scatter' || (settings.type || '').startsWith('scatter')) {
      chartType = 'scatter';
      const vendors = [...new Set(filteredModels.map(m => m.vendor))];
      chartData = {
        datasets: vendors.map(v => ({
          label: v,
          data: filteredModels.filter(m => m.vendor === v).map(m => ({ x: m.cost, y: m.score, name: m.name, reasoning: m.reasoning })),
          backgroundColor: getVendorColor(v),
          pointRadius: settings.dotSize ?? 8,
          pointHoverRadius: (settings.dotSize ?? 8) + 4,
          pointBorderColor: '#ffffff44',
          pointBorderWidth: 2
        }))
      };
      chartOptions.plugins!.legend = { display: true, position: 'top', labels: { color: labelColor, font: fontMain, usePointStyle: true } };
      (chartOptions.plugins as any).datalabels = { display: false };
      chartOptions.scales = {
        x: { title: { display: true, text: 'Total Cost Index', color: labelColor, font: fontMain }, grid: { color: gridColor }, ticks: { color: labelColor, font: fontMain } },
        y: { title: { display: true, text: 'Intelligence', color: labelColor, font: fontMain }, grid: { color: gridColor }, ticks: { color: labelColor, font: fontMain } }
      };
    } else if (settings.type === 'efficiency') {
      const sorted = [...filteredModels].sort((a, b) => a.cpp - b.cpp);
      chartData = {
        labels: sorted.map(m => m.name),
        datasets: [{
          label: 'Cost per Point',
          data: sorted.map(m => m.cpp),
          backgroundColor: sorted.map(m => getVendorColor(m.vendor)),
          borderRadius: 10,
          maxBarThickness: 150
        }]
      };
      chartOptions.indexAxis = isHorizontal ? 'y' : 'x';
      if (chartOptions.plugins?.datalabels) {
        (chartOptions.plugins as any).datalabels.formatter = format.formatFixedCurrency;
      }
    } else if (settings.type === 'reasoning') {
      const pairs = getReasoningPairs(filteredModels);
      chartData = {
        labels: pairs.map(p => p.name),
        datasets: [
          { label: 'Base Int', data: pairs.map(p => p.base), backgroundColor: '#3b82f6', borderRadius: 6, maxBarThickness: 60 },
          { label: 'Reasoning Int', data: pairs.map(p => p.reasoning), backgroundColor: '#ec4899', borderRadius: 6, maxBarThickness: 60 },
          { label: 'Base Cost', data: pairs.map(p => p.baseCost), backgroundColor: '#94a3b866', borderRadius: 6, yAxisID: 'yCost', maxBarThickness: 60 },
          { label: 'Reasoning Cost', data: pairs.map(p => p.reasoningCost), backgroundColor: '#f97316aa', borderRadius: 6, yAxisID: 'yCost', maxBarThickness: 60 }
        ]
      };
      chartOptions.plugins!.legend = { display: true, position: 'top', labels: { color: labelColor, font: fontMain } };
      chartOptions.scales = {
        y: { title: { display: true, text: 'Intelligence', color: labelColor, font: fontMain }, min: 0, max: 100, grid: { color: gridColor }, ticks: { color: labelColor, font: fontMain } },
        yCost: { position: 'right', title: { display: true, text: 'Cost', color: labelColor, font: fontMain }, grid: { display: false }, ticks: { color: labelColor, font: fontMain } },
        x: { grid: { display: false }, ticks: { color: labelColor, font: fontMain } }
      };
    } else if (settings.type === 'combined') {
      const sorted = [...filteredModels].sort((a, b) => b.score - a.score);
      chartData = {
        labels: sorted.map(m => m.name),
        datasets: [
          { label: 'Intelligence', data: sorted.map(m => m.score), backgroundColor: '#3b82f6', borderRadius: 6, maxBarThickness: 100 },
          { label: 'Cost Index', data: sorted.map(m => m.cost), backgroundColor: '#94a3b866', borderRadius: 6, yAxisID: 'yCost', maxBarThickness: 100 }
        ]
      };
      chartOptions.indexAxis = isHorizontal ? 'y' : 'x';
      chartOptions.plugins!.legend = { display: true, position: 'top', labels: { color: labelColor, font: fontMain } };
      chartOptions.scales = {
        y: { title: { display: true, text: 'Intelligence', color: labelColor, font: fontMain }, min: 0, max: 100, grid: { color: gridColor }, ticks: { color: labelColor, font: fontMain } },
        yCost: { position: 'right', title: { display: true, text: 'Cost', color: labelColor, font: fontMain }, grid: { display: false }, ticks: { color: labelColor, font: fontMain } },
        x: { grid: { display: false }, ticks: { color: labelColor, font: fontMain } }
      };
    } else if (settings.type && settings.type.startsWith('quadrant')) {
      chartType = 'scatter';
      const sT = settings.quadrantScoreThreshold ?? 50;
      const cT = settings.quadrantCostThreshold ?? 300;
      
      let quadModels = filteredModels;
      if (settings.type === 'quadrant-best') {
        quadModels = filteredModels.filter(m => m.score >= sT && m.cost <= cT);
      } else if (settings.type === 'quadrant-premium') {
        quadModels = filteredModels.filter(m => m.score >= sT && m.cost > cT);
      } else if (settings.type === 'quadrant-budget') {
        quadModels = filteredModels.filter(m => m.score < sT && m.cost <= cT);
      } else if (settings.type === 'quadrant-avoid') {
        quadModels = filteredModels.filter(m => m.score < sT && m.cost > cT);
      }

      chartData = {
        datasets: [{
          label: 'Models',
          data: quadModels.map(m => ({ x: m.cost, y: m.score, name: m.name, reasoning: m.reasoning })),
          backgroundColor: quadModels.map(m => getVendorColor(m.vendor)),
          pointRadius: settings.dotSize ?? 10,
          pointHoverRadius: (settings.dotSize ?? 10) + 4,
        }]
      };
      if (settings.showThresholds !== false) {
        (chartOptions.plugins as any).annotation = {
          annotations: {
            vLine: { type: 'line', xMin: cT, xMax: cT, borderColor: isDark ? '#475569' : '#94a3b8', borderWidth: 2, borderDash: [6, 6] },
            hLine: { type: 'line', yMin: sT, yMax: sT, borderColor: isDark ? '#475569' : '#94a3b8', borderWidth: 2, borderDash: [6, 6] },
            label1: { type: 'label', xValue: cT * 0.5, yValue: 95, content: ['Leader'], color: '#3b82f6', font: { weight: 'bold', size: 14 } },
            label2: { type: 'label', xValue: cT * 1.5, yValue: 95, content: ['Premium'], color: '#64748b', font: { weight: 'bold', size: 14 } }
          }
        };
      }
      chartOptions.scales = {
        x: { title: { display: true, text: 'Cost Index', color: labelColor, font: fontMain }, grid: { color: gridColor } },
        y: { title: { display: true, text: 'Intelligence', color: labelColor, font: fontMain }, grid: { color: gridColor }, min: 0, max: 100 }
      };
    }

    // Common Tooltip Enhancement for Scatter & Quadrant
    if (chartType === 'scatter' && chartOptions.plugins?.tooltip) {
        chartOptions.plugins.tooltip.callbacks = {
            label: (ctx: any) => {
                const point = ctx.raw as any;
                const modelName = point.name || '';
                const reasoning = point.reasoning ? ' (Reasoning)' : '';
                return `${modelName}${reasoning}: Cost ${point.x}, Score ${point.y}`;
            }
        };
        // Enable datalabels for Scatter/Quadrant if needed or rely on tooltip
        // To show name labels on points directly:
        if (chartOptions.plugins?.datalabels) {
            (chartOptions.plugins as any).datalabels = {
                display: true,
                align: 'top',
                formatter: (value: any) => value.name, // Display model name
                font: { size: 10 },
                color: isDark ? '#ffffff' : '#000000',
                opacity: 0.7
            };
        }
    } else if (settings.type === 'compare') {
      const modelA = data.find(m => m.id === settings.compareModelA);
      const modelB = data.find(m => m.id === settings.compareModelB);
      const models = [modelA, modelB].filter(Boolean) as AIModel[];
      
      // Metrics to compare (normalized to 0-100 scale for visualization if needed, or just raw values)
      // For simplicity, let's compare Score and Cost (scaled down) and Input/Output prices
      const diffScore = (modelA && modelB) ? ((modelA.score - modelB.score) / modelB.score * 100).toFixed(1) : 0;
      
      chartData = {
        labels: ['Intelligence Score', 'Cost Index (/10)', 'Input Price ($/M)', 'Output Price ($/M)'],
        datasets: models.map(m => ({
          label: m.name,
          data: [m.score, m.cost / 10, m.input, m.output],
          backgroundColor: getVendorColor(m.vendor),
          borderRadius: 8,
          barPercentage: 0.6,
          categoryPercentage: 0.8
        }))
      };
      chartOptions.indexAxis = 'y'; // Vertical comparison usually better side-by-side horizontally
      chartOptions.plugins!.legend = { display: true, position: 'top', labels: { color: labelColor, font: fontMain } };
      
      // Add annotation for score difference if both exist
      if (modelA && modelB) {
          chartOptions.plugins!.title = {
              display: true,
              text: `Comparison: ${modelA.name} vs ${modelB.name} (Diff: ${diffScore}%)`,
              color: labelColor,
              font: { size: 16, weight: 'bold', family: "'Outfit', sans-serif" }
          };
      }
    }

    return { chartType, chartData, chartOptions };
  }, [
    settings.type, 
    settings.orientation, 
    settings.selectedModels, 
    settings.dotSize, 
    settings.quadrantScoreThreshold, 
    settings.quadrantCostThreshold, 
    settings.showThresholds, 
    settings.compareModelA, 
    settings.compareModelB, 
    data, 
    isDark
  ]);
};
