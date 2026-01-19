import { useState, useEffect, useRef } from 'react';
import { ChartSettings } from '../types';

// Helper to draw a rounded rectangle
const roundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) => {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
};

export const useChartExport = (settings: ChartSettings, isDark: boolean) => {
  const [showExportPreview, setShowExportPreview] = useState(false);
  const [exportImage, setExportImage] = useState('');
  const [exportConfig, setExportConfig] = useState<{ w: number, h: number } | null>(null);
  const exportResolverRef = useRef<() => void>(null);

  const handleExport = async (w: number = settings.colSpan || 2, h: number = settings.rowSpan || 1) => {
    setExportConfig({ w, h });
    return new Promise<void>((resolve) => {
       // @ts-ignore
       exportResolverRef.current = resolve;
    });
  };

  useEffect(() => {
    if (exportConfig) {
       const timer = setTimeout(() => {
          const container = document.getElementById(`export-container-${settings.id}`);
          const canvas = container?.querySelector('canvas');

          if (canvas) {
             const chartWidth = canvas.width;
             const chartHeight = canvas.height;

             // Calculate scale factor based on chart width (base reference: 800px)
             const baseWidth = 800;
             const scale = Math.max(0.5, Math.min(1.2, chartWidth / baseWidth));

             // Scaled dimensions
             const outerPadding = Math.round(24 * scale);
             const innerPadding = Math.round(40 * scale);
             const headerHeight = Math.round(64 * scale);
             const footerHeight = Math.round(56 * scale);
             const borderRadius = Math.round(20 * scale);

             // Scaled font sizes
             const titleFontSize = Math.round(32 * scale);
             const authorFontSize = Math.round(18 * scale);
             const smallFontSize = Math.round(12 * scale);
             const iconSize = Math.round(16 * scale);

             const cardWidth = chartWidth + (innerPadding * 2);
             const cardHeight = chartHeight + headerHeight + footerHeight + innerPadding;

             const tempCanvas = document.createElement('canvas');
             tempCanvas.width = cardWidth + (outerPadding * 2);
             tempCanvas.height = cardHeight + (outerPadding * 2);

             const ctx = tempCanvas.getContext('2d');
             if (ctx) {
                // Outer background with subtle gradient
                const outerGradient = ctx.createLinearGradient(0, 0, tempCanvas.width, tempCanvas.height);
                if (isDark) {
                   outerGradient.addColorStop(0, '#0f172a');
                   outerGradient.addColorStop(1, '#1e293b');
                } else {
                   outerGradient.addColorStop(0, '#f1f5f9');
                   outerGradient.addColorStop(1, '#e2e8f0');
                }
                ctx.fillStyle = outerGradient;
                ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

                // Card background with rounded corners
                const cardX = outerPadding;
                const cardY = outerPadding;

                // Card shadow (scaled)
                ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.1)';
                ctx.shadowBlur = Math.round(24 * scale);
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = Math.round(8 * scale);

                // Card fill
                roundRect(ctx, cardX, cardY, cardWidth, cardHeight, borderRadius);
                ctx.fillStyle = isDark ? '#1e293b' : '#ffffff';
                ctx.fill();

                // Reset shadow
                ctx.shadowColor = 'transparent';
                ctx.shadowBlur = 0;
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = 0;

                // Card border
                roundRect(ctx, cardX, cardY, cardWidth, cardHeight, borderRadius);
                ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)';
                ctx.lineWidth = 1;
                ctx.stroke();

                // Title
                ctx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
                ctx.font = `bold ${titleFontSize}px "Outfit", "Inter", system-ui, sans-serif`;
                ctx.textAlign = 'left';
                ctx.fillText(settings.customTitle, cardX + innerPadding, cardY + Math.round(44 * scale));

                // Chart
                const chartX = cardX + innerPadding;
                const chartY = cardY + headerHeight;
                ctx.drawImage(canvas, chartX, chartY, chartWidth, chartHeight);

                // Footer separator line
                const footerY = chartY + chartHeight + Math.round(16 * scale);
                ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(cardX + innerPadding, footerY);
                ctx.lineTo(cardX + cardWidth - innerPadding, footerY);
                ctx.stroke();

                // Source text
                ctx.fillStyle = isDark ? '#64748b' : '#94a3b8';
                ctx.font = `500 ${smallFontSize}px "Inter", system-ui, sans-serif`;
                ctx.textAlign = 'left';
                ctx.fillText('Source: artificialanalysis.ai', cardX + innerPadding, footerY + Math.round(30 * scale));

                // Load LinkedIn Logo
                const liLogo = new Image();
                liLogo.crossOrigin = 'anonymous';
                liLogo.src = 'https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png';

                liLogo.onload = () => {
                    // Author name
                    ctx.textAlign = 'right';
                    ctx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
                    ctx.font = `700 ${authorFontSize}px "Outfit", "Inter", system-ui, sans-serif`;
                    const authorX = cardX + cardWidth - innerPadding;
                    ctx.fillText('Krzysztof Karaszewski', authorX, footerY + Math.round(24 * scale));

                    // LinkedIn icon and link
                    const linkText = 'linkedin.com/in/k-karaszewski';
                    ctx.fillStyle = isDark ? '#60a5fa' : '#3b82f6';
                    ctx.font = `500 ${smallFontSize}px "Inter", system-ui, sans-serif`;
                    const linkWidth = ctx.measureText(linkText).width;
                    const linkY = footerY + Math.round(42 * scale);

                    const iconX = authorX - linkWidth - iconSize - Math.round(4 * scale);

                    // Draw LinkedIn icon
                    ctx.drawImage(liLogo, iconX, linkY - Math.round(12 * scale), iconSize, iconSize);

                    // Draw link text
                    ctx.fillText(linkText, authorX, linkY);

                    setExportImage(tempCanvas.toDataURL('image/jpeg', 0.95));
                    setShowExportPreview(true);

                    if (exportResolverRef.current) {
                        exportResolverRef.current();
                        // @ts-ignore
                        exportResolverRef.current = null;
                    }
                };

                // Fallback if LinkedIn logo fails to load
                liLogo.onerror = () => {
                    // Author name
                    ctx.textAlign = 'right';
                    ctx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
                    ctx.font = `700 ${authorFontSize}px "Outfit", "Inter", system-ui, sans-serif`;
                    const authorX = cardX + cardWidth - innerPadding;
                    ctx.fillText('Krzysztof Karaszewski', authorX, footerY + Math.round(24 * scale));

                    // LinkedIn link without icon
                    const linkText = 'linkedin.com/in/k-karaszewski';
                    ctx.fillStyle = isDark ? '#60a5fa' : '#3b82f6';
                    ctx.font = `500 ${smallFontSize}px "Inter", system-ui, sans-serif`;
                    ctx.fillText(linkText, authorX, footerY + Math.round(42 * scale));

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
       }, 600);

       return () => clearTimeout(timer);
    }
  }, [exportConfig, isDark, settings.customTitle, settings.id]);

  return {
    showExportPreview,
    setShowExportPreview,
    exportImage,
    exportConfig,
    setExportConfig,
    handleExport
  };
};
