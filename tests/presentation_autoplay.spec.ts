import { test, expect } from '@playwright/test';

test('presentation mode autoplay verification', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });

  // 1. Enter Presentation Mode using button
  console.log('Entering Presentation Mode...');
  const presentBtn = page.locator('button[title*="Start Presentation Mode"]');
  await expect(presentBtn).toBeVisible();
  await presentBtn.click();
  
  // 2. Verify Presentation Mode is active
  await expect(page.locator('text=Live Analysis')).toBeVisible({ timeout: 5000 });
  
  // 3. Find Play/Autoplay button
  const playButton = page.locator('button:has-text("Play Slides")');
  await expect(playButton).toBeVisible();
  
  // 4. Click Play
  console.log('Starting Autoplay...');
  await playButton.click();
  
  // 5. Verify text changes to "Auto-Playing"
  await expect(page.locator('text=Auto-Playing')).toBeVisible();
  
  // 6. Verify Progress Bar appears (bottom loader)
  const progressLine = page.locator('.animate-\\[progress_5s_linear_infinite\\]');
  await expect(progressLine).toBeVisible();
  
  await page.screenshot({ path: 'presentation_autoplay.png' });
  
  console.log('Verification done.');
});
