import { useCallback, useRef } from 'react';
import PptxGenJS from 'pptxgenjs';
import { ChartSettings, AIModel } from '../types';

interface UsePptxExportProps {
  charts: ChartSettings[];
  data: AIModel[];
  isDark: boolean;
}

// Vendor colors for comparison table
const VENDOR_COLORS: Record<string, string> = {
  'OpenAI': '10a37f',
  'Google': '4285f4',
  'Anthropic': 'd4a27f',
  'Meta': '0668e1',
  'Mistral': 'ff7000',
  'xAI': '1da1f2',
  'DeepSeek': '6366f1',
  'NVIDIA': '76b900',
  'Alibaba': 'ff6a00',
};

// Presentation dimensions in inches (16:9 aspect ratio)
const SLIDE_WIDTH = 10; // Standard PowerPoint width
const SLIDE_HEIGHT = 5.625; // Standard PowerPoint height (16:9)

// Layout constants with safe margins
const MARGIN = 0.3;
const GAP = 0.2;
const HEADER_HEIGHT = 0.7;
const FOOTER_HEIGHT = 0.4;

// Chart area: 3/4 of width, Comments: 1/4 of width
const CHART_WIDTH_RATIO = 0.72;
const COMMENTS_WIDTH_RATIO = 0.28;

export const usePptxExport = ({ charts, data, isDark }: UsePptxExportProps) => {
  const exportContainerRef = useRef<HTMLDivElement | null>(null);

  const captureChartAsImage = useCallback(async (
    chartId: string,
    chartType: string
  ): Promise<string | null> => {
    // Skip comparison tables - they'll be rendered natively
    if (chartType === 'compare') {
      return null;
    }

    const container = document.getElementById(`pptx-export-${chartId}`);
    if (!container) return null;

    // For charts, get the canvas element
    const chartCanvas = container.querySelector('canvas');
    if (chartCanvas) {
      return chartCanvas.toDataURL('image/png');
    }
    return null;
  }, []);

  // Render comparison table as native PPTX table
  const renderComparisonTable = useCallback((
    slide: PptxGenJS.Slide,
    chart: ChartSettings,
    x: number,
    y: number,
    w: number,
    h: number,
    colors: { textColor: string; subTextColor: string; borderColor: string; cardBgColor: string }
  ) => {
    const models = data.filter(m => chart.selectedModels.includes(m.id));
    if (models.length === 0) return;

    const metrics = [
      { id: 'score', label: 'Intelligence', format: (v: number) => v.toFixed(1), better: 'higher' as const },
      { id: 'cost', label: 'Cost/1M', format: (v: number) => `$${(v / 10).toFixed(2)}`, better: 'lower' as const },
      { id: 'input', label: 'Input $', format: (v: number) => `$${v.toFixed(2)}`, better: 'lower' as const },
      { id: 'output', label: 'Output $', format: (v: number) => `$${v.toFixed(2)}`, better: 'lower' as const },
    ];

    // Calculate best values for highlighting
    const bestValues: Record<string, number> = {};
    metrics.forEach(metric => {
      const values = models.map(m => (m as any)[metric.id]).filter(v => typeof v === 'number');
      if (values.length > 0) {
        bestValues[metric.id] = metric.better === 'higher' ? Math.max(...values) : Math.min(...values);
      }
    });

    const padding = 0.15;
    const tableX = x + padding;
    const tableY = y + padding;
    const tableW = w - padding * 2;
    const tableH = h - padding * 2;

    // Calculate column widths
    const labelColWidth = 0.9;
    const modelColWidth = (tableW - labelColWidth) / models.length;
    const rowHeight = tableH / (metrics.length + 1); // +1 for header

    // Header row with model names
    models.forEach((model, colIdx) => {
      const colX = tableX + labelColWidth + colIdx * modelColWidth;
      const vendorColor = VENDOR_COLORS[model.vendor] || '64748b';

      // Vendor color indicator
      slide.addShape('ellipse', {
        x: colX + modelColWidth / 2 - 0.06,
        y: tableY + 0.05,
        w: 0.12,
        h: 0.12,
        fill: { color: vendorColor },
      });

      // Model name
      slide.addText(model.name, {
        x: colX,
        y: tableY + 0.2,
        w: modelColWidth,
        h: 0.25,
        fontSize: 8,
        color: colors.textColor,
        fontFace: 'Arial',
        bold: true,
        align: 'center',
      });

      // Vendor name
      slide.addText(model.vendor, {
        x: colX,
        y: tableY + 0.42,
        w: modelColWidth,
        h: 0.18,
        fontSize: 6,
        color: colors.subTextColor,
        fontFace: 'Arial',
        align: 'center',
      });
    });

    // Metric rows
    metrics.forEach((metric, rowIdx) => {
      const rowY = tableY + rowHeight + rowIdx * rowHeight;

      // Row separator
      slide.addShape('line', {
        x: tableX,
        y: rowY,
        w: tableW,
        h: 0,
        line: { color: colors.borderColor, width: 0.5 },
      });

      // Metric label
      slide.addText(metric.label, {
        x: tableX,
        y: rowY + 0.1,
        w: labelColWidth - 0.1,
        h: rowHeight - 0.2,
        fontSize: 8,
        color: colors.subTextColor,
        fontFace: 'Arial',
        bold: true,
        valign: 'middle',
      });

      // Values for each model
      models.forEach((model, colIdx) => {
        const colX = tableX + labelColWidth + colIdx * modelColWidth;
        const value = (model as any)[metric.id];
        const isBest = bestValues[metric.id] === value;

        slide.addText(metric.format(value), {
          x: colX,
          y: rowY + 0.1,
          w: modelColWidth,
          h: rowHeight - 0.2,
          fontSize: 9,
          color: isBest ? '22c55e' : colors.textColor,
          fontFace: 'Arial',
          bold: isBest,
          align: 'center',
          valign: 'middle',
        });

        // WIN badge for best value
        if (isBest && models.length > 1) {
          slide.addText('WIN', {
            x: colX + modelColWidth / 2 - 0.2,
            y: rowY + rowHeight - 0.25,
            w: 0.4,
            h: 0.15,
            fontSize: 5,
            color: 'ffffff',
            fontFace: 'Arial',
            bold: true,
            align: 'center',
            fill: { color: '22c55e' },
          });
        }
      });
    });
  }, [data]);

  const generatePptx = useCallback(async (
    onProgress?: (current: number, total: number) => void
  ): Promise<void> => {
    const pptx = new PptxGenJS();

    // Set presentation properties
    pptx.author = 'AI Model Analysis Dashboard';
    pptx.title = 'AI Model Analysis Presentation';
    pptx.subject = 'AI Model Comparison and Analysis';
    pptx.layout = 'LAYOUT_16x9';

    // Define colors based on theme
    const bgColor = isDark ? '0f172a' : 'f8fafc';
    const cardBgColor = isDark ? '1e293b' : 'ffffff';
    const textColor = isDark ? 'f1f5f9' : '0f172a';
    const subTextColor = isDark ? '60a5fa' : '3b82f6';
    const borderColor = isDark ? '334155' : 'e2e8f0';
    const commentTextColor = isDark ? 'cbd5e1' : '475569';

    // Process each chart/slide
    for (let i = 0; i < charts.length; i++) {
      const chart = charts[i];

      if (onProgress) {
        onProgress(i + 1, charts.length);
      }

      // Wait for chart to render and capture
      await new Promise(resolve => setTimeout(resolve, 100));

      // Capture chart image
      const chartImage = await captureChartAsImage(chart.id, chart.type);

      // Create slide
      const slide = pptx.addSlide();

      // Background
      slide.background = { color: bgColor };

      // Calculate layout dimensions - ensure everything fits within slide
      const contentWidth = SLIDE_WIDTH - (MARGIN * 2);
      const contentStartY = HEADER_HEIGHT + MARGIN;
      const contentHeight = SLIDE_HEIGHT - HEADER_HEIGHT - FOOTER_HEIGHT - (MARGIN * 2);

      const hasComments = chart.comments && chart.comments.length > 0;
      const chartWidth = hasComments
        ? (contentWidth - GAP) * CHART_WIDTH_RATIO
        : contentWidth;
      const commentsWidth = hasComments
        ? (contentWidth - GAP) * COMMENTS_WIDTH_RATIO
        : 0;

      // Header: Slide indicator and title
      slide.addText(`${i + 1} of ${charts.length}`, {
        x: MARGIN,
        y: MARGIN * 0.5,
        w: 1.5,
        h: 0.25,
        fontSize: 9,
        color: subTextColor,
        fontFace: 'Arial',
        bold: true,
      });

      slide.addText(chart.customTitle, {
        x: MARGIN,
        y: MARGIN * 0.5 + 0.2,
        w: SLIDE_WIDTH - MARGIN * 2,
        h: 0.4,
        fontSize: 20,
        color: textColor,
        fontFace: 'Arial',
        bold: true,
      });

      // Chart card background
      slide.addShape('roundRect', {
        x: MARGIN,
        y: contentStartY,
        w: chartWidth,
        h: contentHeight,
        fill: { color: cardBgColor },
        line: { color: borderColor, width: 1 },
        rectRadius: 0.15,
        shadow: {
          type: 'outer',
          blur: 4,
          offset: 2,
          angle: 90,
          opacity: 0.15,
          color: '000000',
        },
      });

      // Add chart content
      if (chart.type === 'compare') {
        // Render comparison table natively
        renderComparisonTable(
          slide,
          chart,
          MARGIN,
          contentStartY,
          chartWidth,
          contentHeight,
          { textColor, subTextColor, borderColor, cardBgColor }
        );
      } else if (chartImage) {
        // Calculate image dimensions to fit within card with padding
        const imagePadding = 0.2;
        const imageWidth = chartWidth - imagePadding * 2;
        const imageHeight = contentHeight - imagePadding * 2;

        slide.addImage({
          data: chartImage,
          x: MARGIN + imagePadding,
          y: contentStartY + imagePadding,
          w: imageWidth,
          h: imageHeight,
          sizing: {
            type: 'contain',
            w: imageWidth,
            h: imageHeight,
          },
        });
      }

      // Comments card (if has comments)
      if (hasComments && chart.comments) {
        const commentsX = MARGIN + chartWidth + GAP;

        // Comments card background
        slide.addShape('roundRect', {
          x: commentsX,
          y: contentStartY,
          w: commentsWidth,
          h: contentHeight,
          fill: { color: cardBgColor },
          line: { color: borderColor, width: 1 },
          rectRadius: 0.15,
          shadow: {
            type: 'outer',
            blur: 4,
            offset: 2,
            angle: 90,
            opacity: 0.15,
            color: '000000',
          },
        });

        // Comments header
        slide.addText('Highlights', {
          x: commentsX + 0.15,
          y: contentStartY + 0.15,
          w: commentsWidth - 0.3,
          h: 0.3,
          fontSize: 12,
          color: textColor,
          fontFace: 'Arial',
          bold: true,
        });

        // Separator line
        slide.addShape('line', {
          x: commentsX + 0.15,
          y: contentStartY + 0.5,
          w: commentsWidth - 0.3,
          h: 0,
          line: { color: borderColor, width: 1 },
        });

        // Comments as bullet points
        const commentsStartY = contentStartY + 0.6;
        const commentSpacing = 0.4;
        const availableHeight = contentHeight - 0.7;
        const maxComments = Math.floor(availableHeight / commentSpacing);

        chart.comments.slice(0, maxComments).forEach((comment, idx) => {
          const cleanComment = comment.replace(/^[•\-\*]\s*/, '');

          // Bullet point
          slide.addShape('ellipse', {
            x: commentsX + 0.2,
            y: commentsStartY + idx * commentSpacing + 0.06,
            w: 0.08,
            h: 0.08,
            fill: { color: subTextColor },
          });

          // Comment text
          slide.addText(cleanComment, {
            x: commentsX + 0.35,
            y: commentsStartY + idx * commentSpacing,
            w: commentsWidth - 0.5,
            h: commentSpacing - 0.05,
            fontSize: 9,
            color: commentTextColor,
            fontFace: 'Arial',
            valign: 'top',
            wrap: true,
          });
        });
      }

      // Footer with source
      slide.addText('Source: artificialanalysis.ai', {
        x: MARGIN,
        y: SLIDE_HEIGHT - FOOTER_HEIGHT,
        w: 3,
        h: 0.25,
        fontSize: 8,
        color: isDark ? '64748b' : '94a3b8',
        fontFace: 'Arial',
      });

      // Author info
      slide.addText('Krzysztof Karaszewski', {
        x: SLIDE_WIDTH - MARGIN - 2.5,
        y: SLIDE_HEIGHT - FOOTER_HEIGHT,
        w: 2.5,
        h: 0.25,
        fontSize: 9,
        color: textColor,
        fontFace: 'Arial',
        bold: true,
        align: 'right',
      });
    }

    // Generate and download the file
    const fileName = `AI_Model_Analysis_${new Date().toISOString().slice(0, 10)}.pptx`;
    await pptx.writeFile({ fileName });
  }, [charts, isDark, captureChartAsImage, renderComparisonTable]);

  return {
    generatePptx,
    exportContainerRef,
  };
};
