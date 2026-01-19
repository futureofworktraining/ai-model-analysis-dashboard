import React, { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import annotationPlugin from 'chartjs-plugin-annotation';
import { ChartSettings, AIModel } from '../types';
import { useChartConfig } from '../hooks/useChartConfig';

Chart.register(...registerables, ChartDataLabels, annotationPlugin);

interface ChartRendererProps {
  settings: ChartSettings;
  data: AIModel[];
  isPresentation?: boolean;
  isDark: boolean;
  onUpdate?: (id: string, updates: Partial<ChartSettings>) => void;
}

import { ComparisonTable } from './ComparisonTable';

export const ChartRenderer: React.FC<ChartRendererProps & { animate?: boolean }> = ({ settings, data, isPresentation, isDark, animate = true, onUpdate }) => {
  if (settings.type === 'compare') {
    return <ComparisonTable settings={settings} data={data} isPresentation={isPresentation} isDark={isDark} onUpdate={onUpdate} />;
  }

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);
  const { chartType, chartData, chartOptions } = useChartConfig(settings, data, isDark, isPresentation);

  useEffect(() => {
    if (!canvasRef.current || settings.type === 'compare') return; // Skip if compare

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const finalOptions = {
        ...chartOptions,
        animation: animate ? {} : false as const
    };

    chartInstance.current = new Chart(ctx, {
      type: chartType,
      data: chartData,
      options: finalOptions as any
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [chartType, chartData, chartOptions, settings.type]);

  // Handle click outside to deselect chart
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        canvasRef.current && 
        !canvasRef.current.contains(event.target as Node) && 
        chartInstance.current
      ) {
        const activeElements = chartInstance.current.getActiveElements();
        
        if (activeElements.length > 0) {
          chartInstance.current.setActiveElements([]);
          
          if (chartInstance.current.tooltip) {
             // @ts-ignore - Internal API but often necessary for full clear
             chartInstance.current.tooltip.setActiveElements([], { x: 0, y: 0 });
          }
          
          chartInstance.current.update();
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="w-full h-full min-h-[300px] relative select-none">
      <canvas ref={canvasRef} />
    </div>
  );
};
