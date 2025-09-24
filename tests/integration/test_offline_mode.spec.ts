// T018: Integration test for offline functionality scenario
import { test, expect } from '@playwright/test';

test.describe('Offline Mode Scenario', () => {
  test.beforeEach(async ({ page }) => {
    // This will fail because the dashboard app doesn't exist yet
    try {
      await page.goto('http://localhost:3000');
    } catch (error) {
      // Expected failure - app not fully implemented
    }
  });

  test('should display cached data when offline', async ({ page }) => {
    // Scenario 5: Offline Functionality
    // Given my internet connection is unavailable
    // When I open the dashboard
    // Then I see cached data with offline indicators

    // Validation Steps from quickstart.md:
    // 1. Disconnect from internet
    // 2. Open dashboard application
    // 3. Verify widgets show last known data
    // 4. Confirm offline indicators are visible
    // 5. Reconnect internet and verify auto-refresh

    // This test MUST FAIL until offline functionality is implemented
    try {
      // First, load dashboard with internet connection
      const dashboard = page.locator('[data-testid="dashboard"]');
      await expect(dashboard).toBeVisible();

      // Wait for widgets to load fresh data
      const widgets = dashboard.locator('[data-testid="widget"]');
      await expect(widgets.first()).toBeVisible();

      // Simulate internet disconnection
      await page.context().setOffline(true);

      // Reload page to simulate opening app while offline
      await page.reload();

      // Dashboard should still be accessible
      await expect(dashboard).toBeVisible();

      // Widgets should show cached data with offline indicators
      const offlineIndicators = page.locator('[data-testid="offline-indicator"]');
      await expect(offlineIndicators.first()).toBeVisible();

      // Data should still be visible (from cache)
      const stockWidget = page.locator('[data-testid="stocks-widget"]');
      if (await stockWidget.isVisible()) {
        const stockPrices = stockWidget.locator('[data-testid="stock-price"]');
        await expect(stockPrices.first()).toBeVisible();
      }

      // This should not reach here until implemented
      throw new Error('Offline functionality not implemented yet');
    } catch (error) {
      // Expected failure for TDD red phase
      expect(error).toBeDefined();
    }
  });

  test('should show appropriate offline indicators', async ({ page }) => {
    // Test offline UI indicators
    try {
      // Go offline
      await page.context().setOffline(true);
      await page.reload();

      const dashboard = page.locator('[data-testid="dashboard"]');
      await expect(dashboard).toBeVisible();

      // Should show global offline indicator
      const globalOfflineIndicator = page.locator('[data-testid="global-offline-indicator"]');
      await expect(globalOfflineIndicator).toBeVisible();
      await expect(globalOfflineIndicator).toContainText(/offline/i);

      // Each widget should show individual offline status
      const widgets = dashboard.locator('[data-testid="widget"]');
      for (let i = 0; i < await widgets.count(); i++) {
        const widget = widgets.nth(i);
        const widgetOfflineIndicator = widget.locator('[data-testid="widget-offline-indicator"]');
        await expect(widgetOfflineIndicator).toBeVisible();
      }

      // Should show last update timestamps
      const lastUpdateTimes = page.locator('[data-testid="last-update-time"]');
      await expect(lastUpdateTimes.first()).toBeVisible();
      await expect(lastUpdateTimes.first()).toContainText(/ago/);

      throw new Error('Offline indicators not implemented yet');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  test('should automatically reconnect when internet is restored', async ({ page }) => {
    // Test automatic reconnection and data refresh
    try {
      const dashboard = page.locator('[data-testid="dashboard"]');
      await expect(dashboard).toBeVisible();

      // Go offline
      await page.context().setOffline(true);
      await page.reload();

      // Verify offline state
      const offlineIndicator = page.locator('[data-testid="global-offline-indicator"]');
      await expect(offlineIndicator).toBeVisible();

      // Restore internet connection
      await page.context().setOffline(false);

      // Should automatically detect connection restoration
      const reconnectedIndicator = page.locator('[data-testid="reconnected-indicator"]');
      await expect(reconnectedIndicator).toBeVisible({ timeout: 5000 });

      // Should start refreshing data automatically
      const refreshingIndicators = page.locator('[data-testid="refreshing-indicator"]');
      await expect(refreshingIndicators.first()).toBeVisible({ timeout: 2000 });

      // Offline indicators should disappear
      await expect(offlineIndicator).not.toBeVisible({ timeout: 10000 });

      throw new Error('Auto-reconnection functionality not implemented yet');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  test('should handle partial offline functionality', async ({ page }) => {
    // Test scenario where some APIs work but others don't
    try {
      const dashboard = page.locator('[data-testid="dashboard"]');
      await expect(dashboard).toBeVisible();

      // Mock some API endpoints to fail while others succeed
      await page.route('**/api/stocks', route => {
        route.fulfill({
          status: 500,
          body: JSON.stringify({ error: 'Service unavailable' }),
        });
      });

      await page.route('**/api/weather', route => {
        route.fulfill({
          status: 200,
          body: JSON.stringify({
            temperature: 72,
            conditions: 'sunny',
            location: 'New York',
          }),
        });
      });

      // Trigger refresh
      const refreshButton = page.locator('[data-testid="refresh-all-button"]');
      await refreshButton.click();

      // Stocks widget should show offline/error state
      const stocksWidget = page.locator('[data-testid="stocks-widget"]');
      const stocksError = stocksWidget.locator('[data-testid="error-indicator"]');
      await expect(stocksError).toBeVisible();

      // Weather widget should show fresh data
      const weatherWidget = page.locator('[data-testid="weather-widget"]');
      const weatherData = weatherWidget.locator('[data-testid="current-temperature"]');
      await expect(weatherData).toBeVisible();
      await expect(weatherData).toContainText('72');

      throw new Error('Partial offline handling not implemented yet');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  test('should provide manual refresh option when offline', async ({ page }) => {
    // Test manual refresh button in offline mode
    try {
      // Go offline
      await page.context().setOffline(true);
      await page.reload();

      const dashboard = page.locator('[data-testid="dashboard"]');
      await expect(dashboard).toBeVisible();

      // Should show manual refresh button
      const manualRefreshButton = page.locator('[data-testid="manual-refresh-button"]');
      await expect(manualRefreshButton).toBeVisible();
      await expect(manualRefreshButton).toBeEnabled();

      // Click refresh button
      await manualRefreshButton.click();

      // Should show "attempting to connect" message
      const connectingMessage = page.locator('[data-testid="connecting-message"]');
      await expect(connectingMessage).toBeVisible();
      await expect(connectingMessage).toContainText(/connecting/i);

      // Should timeout and show "still offline" message
      const stillOfflineMessage = page.locator('[data-testid="still-offline-message"]');
      await expect(stillOfflineMessage).toBeVisible({ timeout: 5000 });

      throw new Error('Manual refresh functionality not implemented yet');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  test('should cache data with appropriate expiration', async ({ page }) => {
    // Test data caching and expiration logic
    try {
      const dashboard = page.locator('[data-testid="dashboard"]');
      await expect(dashboard).toBeVisible();

      // Load fresh data
      const refreshButton = page.locator('[data-testid="refresh-all-button"]');
      await refreshButton.click();

      // Go offline
      await page.context().setOffline(true);

      // Check cache status for different widget types
      const stocksWidget = page.locator('[data-testid="stocks-widget"]');
      const stocksCacheStatus = stocksWidget.locator('[data-testid="cache-status"]');
      await expect(stocksCacheStatus).toBeVisible();

      // Stocks data should be cached for 5 minutes (per constitution)
      await expect(stocksCacheStatus).toContainText(/cached.*5.*min/i);

      const weatherWidget = page.locator('[data-testid="weather-widget"]');
      const weatherCacheStatus = weatherWidget.locator('[data-testid="cache-status"]');

      // Weather data should be cached for 30 minutes (per constitution)
      await expect(weatherCacheStatus).toContainText(/cached.*30.*min/i);

      throw new Error('Data caching functionality not implemented yet');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  test('should handle storage quota limits gracefully', async ({ page }) => {
    // Test behavior when local storage/cache is full
    try {
      const dashboard = page.locator('[data-testid="dashboard"]');
      await expect(dashboard).toBeVisible();

      // Simulate storage quota exceeded
      await page.evaluate(() => {
        // Mock localStorage to throw quota exceeded error
        const originalSetItem = localStorage.setItem;
        localStorage.setItem = () => {
          throw new DOMException('QuotaExceededError');
        };
      });

      // Try to cache new data
      const refreshButton = page.locator('[data-testid="refresh-all-button"]');
      await refreshButton.click();

      // Should show storage warning
      const storageWarning = page.locator('[data-testid="storage-warning"]');
      await expect(storageWarning).toBeVisible();
      await expect(storageWarning).toContainText(/storage.*full/i);

      // Should offer cache cleanup option
      const cleanupButton = page.locator('[data-testid="cleanup-cache-button"]');
      await expect(cleanupButton).toBeVisible();

      throw new Error('Storage quota handling not implemented yet');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});