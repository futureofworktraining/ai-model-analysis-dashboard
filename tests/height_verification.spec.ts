import { test, expect } from '@playwright/test';

test('custom height verification', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });

  // 1. Ensure we have a vertical chart first, then toggle it to horizontal
  // The first chart is Intelligence Leaderboard (vertical by default)
  const firstChart = page.locator('.card').first();
  const toggleOrientationBtn = firstChart.locator('button[title="Toggle Orientation"]');
  
  // Click to make it Horizontal (if it was vertical)
  // We can check icon or state, but clicking once usually toggles to horizontal if default is vertical.
  // Wait, default is 'vertical'. Click changes to 'horizontal'.
  console.log('Toggling orientation...');
  await toggleOrientationBtn.click();
  
  // 2. Look for Height Slider
  const heightSlider = firstChart.locator('input[type="range"]');
  await expect(heightSlider).toBeVisible();
  
  // 3. Change Height
  console.log('Changing height...');
  // It's 400 default. Change to 800.
  await heightSlider.fill('800');
  
  // 4. Verify Chart Box Height
  const chartBox = firstChart.locator('div[id^="chart-box-"]');
  // Check style attribute
  await expect(chartBox).toHaveAttribute('style', /height: 800px/);
  
  await page.screenshot({ path: 'custom_height_verification.png' });
  
  console.log('Verification done.');
});
