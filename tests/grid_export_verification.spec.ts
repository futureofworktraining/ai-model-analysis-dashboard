import { test, expect } from '@playwright/test';
import path from 'path';

test('grid config and export verification', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });

  // 1. Verify Grid Controls exist by title-based selector
  // Note: the updated code uses title="X Columns" or "X Column"
  console.log('Testing Grid Configuration...');
  const gridButton3 = page.locator('button[title="3 Columns"]');
  await expect(gridButton3).toBeVisible();
  
  await gridButton3.click();
  // Check active state class
  await expect(gridButton3).toHaveClass(/bg-white|bg-slate-700/);
  
  await page.screenshot({ path: 'grid_layout_3cols.png' });

  // 2. Add Charts to fill grid
  // Open modal if not open.
  // The snapshot shows "Add Analysis" button is active/visible.
  const addAnalysisBtn = page.locator('button:has-text("Add Analysis")');
  await addAnalysisBtn.click();
  
  // Wait for modal content
  await page.waitForSelector('text=Select a visualization type', { state: 'visible' });

  // Add Intelligence Ranking
  await page.click('button:has-text("Intelligence Ranking")');
  // Modal closes? Wait for it. Or click Add Analysis again if needed.
  // The app implementation usually closes modal on select.
  
  // Add another chart
  await addAnalysisBtn.click();
  await page.waitForSelector('text=Cost Index', { state: 'visible' });
  await page.click('button:has-text("Cost Index")');

  // Add another to ensure 3 cols filled or visible
  await addAnalysisBtn.click();
  await page.waitForSelector('text=Value Matrix', { state: 'visible' });
  await page.click('button:has-text("Value Matrix")');

  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'filled_grid.png', fullPage: true });

  // 3. Verify Download Logic
  console.log('Verifying Export...');
  // Find "Export as JPEG" button on the first chart
  const exportBtn = page.locator('button[title="Export as JPEG"]').first();
  await expect(exportBtn).toBeVisible();
  
  // Just ensure it is clickable
  await exportBtn.click();
  
  console.log('Verification done.');
});
