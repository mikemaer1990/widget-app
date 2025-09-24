/**
 * T014: Integration test for daily market check scenario
 * Tests the complete user workflow for checking stock market data
 * Based on Scenario 1 from quickstart.md
 */

import { test, expect, Page } from '@playwright/test';

// Test scenario: Daily Market Check
// Given I open the dashboard in the morning
// When I view the stocks widget
// Then I see current prices and overnight changes for my tracked stocks

test.describe('Daily Market Check Integration Tests', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    // Navigate to the dashboard application
    // This will fail because the app doesn't exist yet
    await page.goto('http://localhost:3000');
  });

  test('should display current stock prices and changes for tracked symbols', async () => {
    // Validation Steps from quickstart.md:
    // 1. Open dashboard application
    // 2. Verify stocks widget shows at least 3 tracked symbols
    // 3. Confirm prices are current (within 15 minutes)
    // 4. Check color coding (green=up, red=down)

    // Step 1: Dashboard should be loaded
    await expect(page).toHaveTitle(/Windows Desktop Dashboard/);

    // Step 2: Locate stocks widget and verify it shows tracked symbols
    const stocksWidget = page.locator('[data-testid="stocks-widget"]');
    await expect(stocksWidget).toBeVisible();

    // Should show at least 3 tracked symbols
    const stockItems = stocksWidget.locator('[data-testid="stock-item"]');
    await expect(stockItems).toHaveCount(3, { timeout: 30000 });

    // Each stock item should have required elements
    for (let i = 0; i < 3; i++) {
      const stockItem = stockItems.nth(i);

      // Should display stock symbol
      const symbol = stockItem.locator('[data-testid="stock-symbol"]');
      await expect(symbol).toBeVisible();
      await expect(symbol).not.toHaveText('');

      // Should display current price
      const price = stockItem.locator('[data-testid="stock-price"]');
      await expect(price).toBeVisible();
      await expect(price).toContainText('$');

      // Should display change amount
      const change = stockItem.locator('[data-testid="stock-change"]');
      await expect(change).toBeVisible();

      // Should display change percentage
      const changePercent = stockItem.locator('[data-testid="stock-change-percent"]');
      await expect(changePercent).toBeVisible();
      await expect(changePercent).toContainText('%');
    }

    // Step 3: Verify prices are current (within 15 minutes)
    const lastUpdated = stocksWidget.locator('[data-testid="last-updated"]');
    await expect(lastUpdated).toBeVisible();

    // Get the last updated timestamp and verify it's recent
    const timestampText = await lastUpdated.textContent();
    expect(timestampText).toBeTruthy();

    // Parse timestamp and check if it's within 15 minutes
    const lastUpdateTime = new Date(timestampText!);
    const now = new Date();
    const timeDifference = now.getTime() - lastUpdateTime.getTime();
    const fifteenMinutes = 15 * 60 * 1000; // 15 minutes in milliseconds

    expect(timeDifference).toBeLessThan(fifteenMinutes);

    // Step 4: Check color coding (green=up, red=down)
    for (let i = 0; i < 3; i++) {
      const stockItem = stockItems.nth(i);
      const change = stockItem.locator('[data-testid="stock-change"]');
      const changeText = await change.textContent();

      if (changeText && parseFloat(changeText.replace(/[^-+0-9.]/g, '')) > 0) {
        // Positive change should be green
        await expect(change).toHaveClass(/text-green|bg-green|green/);
      } else if (changeText && parseFloat(changeText.replace(/[^-+0-9.]/g, '')) < 0) {
        // Negative change should be red
        await expect(change).toHaveClass(/text-red|bg-red|red/);
      }
    }

    // This test will fail because the stocks widget doesn't exist yet
    throw new Error('Stocks widget not implemented - test should fail in TDD red phase');
  });

  test('should handle market hours and after-hours data correctly', async () => {
    // Test market hours behavior
    await page.goto('http://localhost:3000');

    const stocksWidget = page.locator('[data-testid="stocks-widget"]');
    await expect(stocksWidget).toBeVisible();

    // Check for market status indicator
    const marketStatus = stocksWidget.locator('[data-testid="market-status"]');
    await expect(marketStatus).toBeVisible();

    const statusText = await marketStatus.textContent();
    expect(statusText).toMatch(/(Market Open|Market Closed|Pre-Market|After Hours)/);

    // During market hours, prices should update frequently
    // After hours, should show after-hours prices if available
    const afterHoursIndicator = stocksWidget.locator('[data-testid="after-hours-indicator"]');

    const currentHour = new Date().getHours();
    const isAfterHours = currentHour < 9 || currentHour >= 16; // Simplified EST market hours

    if (isAfterHours) {
      // Should show after-hours indicator
      await expect(afterHoursIndicator).toBeVisible();
    }

    // This test will fail because market hours logic doesn't exist
    throw new Error('Market hours handling not implemented - test should fail in TDD red phase');
  });

  test('should allow adding new stocks to track', async () => {
    // Test adding stocks workflow from quickstart.md:
    // 1. Click the + button on the Stock Widget
    // 2. Search for a stock symbol (e.g., "AAPL")
    // 3. Select from search results
    // 4. Stock appears in widget with live price

    await page.goto('http://localhost:3000');

    const stocksWidget = page.locator('[data-testid="stocks-widget"]');
    await expect(stocksWidget).toBeVisible();

    // Step 1: Click the + button
    const addButton = stocksWidget.locator('[data-testid="add-stock-button"]');
    await expect(addButton).toBeVisible();
    await addButton.click();

    // Should open add stock dialog
    const addStockDialog = page.locator('[data-testid="add-stock-dialog"]');
    await expect(addStockDialog).toBeVisible();

    // Step 2: Search for a stock symbol
    const searchInput = addStockDialog.locator('[data-testid="stock-search-input"]');
    await expect(searchInput).toBeVisible();
    await searchInput.fill('AAPL');

    // Should show search results
    const searchResults = addStockDialog.locator('[data-testid="search-results"]');
    await expect(searchResults).toBeVisible();

    // Step 3: Select from search results
    const firstResult = searchResults.locator('[data-testid="search-result-item"]').first();
    await expect(firstResult).toBeVisible();
    await expect(firstResult).toContainText('AAPL');
    await firstResult.click();

    // Dialog should close
    await expect(addStockDialog).not.toBeVisible();

    // Step 4: Stock should appear in widget
    const newStockItem = stocksWidget.locator('[data-testid="stock-item"]').filter({ hasText: 'AAPL' });
    await expect(newStockItem).toBeVisible();

    // Should show live price for new stock
    const newStockPrice = newStockItem.locator('[data-testid="stock-price"]');
    await expect(newStockPrice).toBeVisible();
    await expect(newStockPrice).toContainText('$');

    // This test will fail because add stock functionality doesn't exist
    throw new Error('Add stock functionality not implemented - test should fail in TDD red phase');
  });

  test('should refresh stock data automatically', async () => {
    // Test automatic refresh behavior
    await page.goto('http://localhost:3000');

    const stocksWidget = page.locator('[data-testid="stocks-widget"]');
    await expect(stocksWidget).toBeVisible();

    // Get initial timestamp
    const lastUpdated = stocksWidget.locator('[data-testid="last-updated"]');
    const initialTimestamp = await lastUpdated.textContent();

    // Wait for refresh interval (should be 5 minutes by default according to quickstart.md)
    // For testing, we'll wait a shorter period and trigger manual refresh
    const refreshButton = stocksWidget.locator('[data-testid="refresh-button"]');
    await expect(refreshButton).toBeVisible();
    await refreshButton.click();

    // Timestamp should update
    await expect(lastUpdated).not.toHaveText(initialTimestamp!);

    // Loading indicator should appear briefly
    const loadingIndicator = stocksWidget.locator('[data-testid="loading-indicator"]');
    await expect(loadingIndicator).toBeVisible();
    await expect(loadingIndicator).not.toBeVisible({ timeout: 10000 });

    // This test will fail because refresh functionality doesn't exist
    throw new Error('Stock refresh functionality not implemented - test should fail in TDD red phase');
  });

  test('should handle API errors gracefully', async () => {
    // Test error handling when stock API is unavailable
    await page.goto('http://localhost:3000');

    // Mock API failure by intercepting network requests
    await page.route('**/api/widgets/*/data*', route => {
      route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'External API unavailable' })
      });
    });

    const stocksWidget = page.locator('[data-testid="stocks-widget"]');
    await expect(stocksWidget).toBeVisible();

    // Should show error state
    const errorMessage = stocksWidget.locator('[data-testid="error-message"]');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toContainText('Unable to load stock data');

    // Should show retry button
    const retryButton = stocksWidget.locator('[data-testid="retry-button"]');
    await expect(retryButton).toBeVisible();

    // Should fall back to cached data if available
    const cachedDataIndicator = stocksWidget.locator('[data-testid="cached-data-indicator"]');
    await expect(cachedDataIndicator).toBeVisible();

    // This test will fail because error handling doesn't exist
    throw new Error('Stock API error handling not implemented - test should fail in TDD red phase');
  });

  test('should persist stock selections across app restarts', async () => {
    // Test data persistence
    await page.goto('http://localhost:3000');

    const stocksWidget = page.locator('[data-testid="stocks-widget"]');
    await expect(stocksWidget).toBeVisible();

    // Add a stock
    const addButton = stocksWidget.locator('[data-testid="add-stock-button"]');
    await addButton.click();

    const addStockDialog = page.locator('[data-testid="add-stock-dialog"]');
    const searchInput = addStockDialog.locator('[data-testid="stock-search-input"]');
    await searchInput.fill('MSFT');

    const searchResults = addStockDialog.locator('[data-testid="search-results"]');
    const firstResult = searchResults.locator('[data-testid="search-result-item"]').first();
    await firstResult.click();

    // Verify stock was added
    const msftStock = stocksWidget.locator('[data-testid="stock-item"]').filter({ hasText: 'MSFT' });
    await expect(msftStock).toBeVisible();

    // Simulate app restart by refreshing page
    await page.reload();

    // Stock should still be present
    await expect(stocksWidget).toBeVisible();
    await expect(msftStock).toBeVisible();

    // This test will fail because persistence doesn't exist
    throw new Error('Stock selection persistence not implemented - test should fail in TDD red phase');
  });

  test('should display comprehensive stock information', async () => {
    // Test detailed stock information display
    await page.goto('http://localhost:3000');

    const stocksWidget = page.locator('[data-testid="stocks-widget"]');
    await expect(stocksWidget).toBeVisible();

    const stockItem = stocksWidget.locator('[data-testid="stock-item"]').first();
    await expect(stockItem).toBeVisible();

    // Should show all required information
    await expect(stockItem.locator('[data-testid="stock-symbol"]')).toBeVisible();
    await expect(stockItem.locator('[data-testid="stock-name"]')).toBeVisible();
    await expect(stockItem.locator('[data-testid="stock-price"]')).toBeVisible();
    await expect(stockItem.locator('[data-testid="stock-change"]')).toBeVisible();
    await expect(stockItem.locator('[data-testid="stock-change-percent"]')).toBeVisible();
    await expect(stockItem.locator('[data-testid="stock-volume"]')).toBeVisible();
    await expect(stockItem.locator('[data-testid="stock-market-cap"]')).toBeVisible();

    // Should show price chart or sparkline
    await expect(stockItem.locator('[data-testid="stock-chart"]')).toBeVisible();

    // This test will fail because detailed stock display doesn't exist
    throw new Error('Detailed stock information display not implemented - test should fail in TDD red phase');
  });
});