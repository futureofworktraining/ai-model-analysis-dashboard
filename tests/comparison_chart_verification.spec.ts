import { test, expect } from '@playwright/test';

test('comparison chart verification', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });

  // 1. Add a new Comparison Chart via Modal
  await page.click('text=Add Chart');
  const modal = page.locator('#addChartModal'); // This ID might be from the HTML version? React version uses AddChartModal component.
  // The React App.tsx renders AddChartModal with isOpen prop.
  // Let's check how AddChartModal is implemented.
  
  // Use text selector which is safer for React component specifics not known perfectly
  await expect(page.locator('text=Add New Chart')).toBeVisible();
  
  // Select "Model Comparison"
  // The modal uses buttons with h3 containing the title
  await page.click('h3:has-text("Model Comparison")');
  // or verify it rendered and click it
  // No need to click "Add Chart" again as the logic inside AddChartModal calls onSelect immediately on click
  
  // 2. Verify Chart Card appears
  const chartCard = page.locator('.card', { hasText: 'Model Comparison' }).first();
  await expect(chartCard).toBeVisible();

  // 3. Verify Comparison Selectors appear
  const selectA = chartCard.locator('select').first();
  const selectB = chartCard.locator('select').nth(1);
  
  await expect(selectA).toBeVisible();
  await expect(selectB).toBeVisible();
  
  // 4. Select Models
  // Assuming models are loaded, let's select by index or value if known. 
  // We'll just select the second option (index 1) to ensure a change.
  await selectA.selectOption({ index: 1 }); 
  await selectB.selectOption({ index: 2 });

  // 5. Verify Table is present (instead of canvas)
  const tableHeader = chartCard.locator('text=Intelligence Score');
  await expect(tableHeader).toBeVisible();
  
  // Verify comparison values are displayed (look for "WIN" badge or similar)
  // await expect(chartCard.locator('text=WIN').first()).toBeVisible();

  await page.screenshot({ path: 'comparison_chart.png' });
});
