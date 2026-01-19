import { test, expect } from '@playwright/test';
import path from 'path';

test('visual verification', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  
  console.log('Navigating to app...');
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  
  // 1. Dashboard Screenshot
  console.log('Taking dashboard screenshot...');
  await page.screenshot({ path: 'dashboard_main.png', fullPage: true });
  
  // 2. Data Editor Verification
  console.log('Opening Data Editor...');
  await page.click('button:has-text("Data")'); 
  await page.waitForSelector('text=Intelligence Data Editor', { state: 'visible' });
  await page.screenshot({ path: 'data_editor_open.png' });
  
  // Close Data Editor via test ID
  console.log('Closing Data Editor...');
  await page.click('[data-testid="close-editor"]');
  await expect(page.locator('text=Intelligence Data Editor')).not.toBeVisible();

  // 3. Add Dual Perspective Chart
  console.log('Adding Dual Perspective analysis...');
  await page.click('button:has-text("Add Analysis")');
  await page.waitForSelector('text=Dual Perspective', { state: 'visible' });
  await page.click('text=Dual Perspective'); 
  
  // Wait for the new chart to render
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'new_chart_added.png', fullPage: true });

  // 4. Verify Clone and Download buttons exist
  console.log('Verifying control buttons...');
  const firstChartName = 'Intelligence Leaderboard';
  const firstChart = page.locator('.glass, .card').filter({ hasText: firstChartName }).first();
  await expect(firstChart.locator('button[title="Clone Chart"]')).toBeVisible();
  await expect(firstChart.locator('button[title="Export as JPEG"]')).toBeVisible();

  console.log('Visual verification complete.');
});
