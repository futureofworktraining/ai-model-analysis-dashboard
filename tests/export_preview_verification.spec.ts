import { test, expect } from '@playwright/test';

test('export preview verification', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });

  // 1. Click the "Export" button on the first chart
  console.log('Testing Export Preview...');
  const exportBtn = page.locator('button[title="Export as JPEG"]').first();
  await expect(exportBtn).toBeVisible();
  await exportBtn.click();
  
  // 2. Wait for the modal to appear
  const modal = page.locator('text=Export Preview');
  await expect(modal).toBeVisible({ timeout: 10000 });
  
  // 3. Verify content
  await expect(page.locator('text=Krzysztof Karaszewski')).not.toBeVisible(); // Not visible as text, it's inside the image
  // However, we can check if the image is loaded in the modal
  const previewImg = page.locator('img[alt="Export Preview"]');
  await expect(previewImg).toBeVisible();
  
  // 4. Take screenshot of the preview
  await page.screenshot({ path: 'export_preview_modal.png' });
  
  console.log('Verification done.');
});
