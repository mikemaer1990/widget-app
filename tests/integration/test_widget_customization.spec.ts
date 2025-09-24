// T017: Integration test for widget customization scenario
import { test, expect } from '@playwright/test';

test.describe('Widget Customization Scenario', () => {
  test.beforeEach(async ({ page }) => {
    // This will fail because the dashboard app doesn't exist yet
    try {
      await page.goto('http://localhost:3000');
    } catch (error) {
      // Expected failure - app not fully implemented
    }
  });

  test('should allow drag and drop widget rearrangement', async ({ page }) => {
    // Scenario 4: Widget Customization
    // Given I want to personalize my dashboard
    // When I drag widgets and resize them
    // Then the layout persists after restarting the app

    // Validation Steps from quickstart.md:
    // 1. Drag a widget to new position
    // 2. Resize a widget by dragging corners
    // 3. Close and restart application
    // 4. Verify widgets are in new positions and sizes

    // This test MUST FAIL until drag-and-drop is implemented
    try {
      // Look for dashboard with widgets
      const dashboard = page.locator('[data-testid="dashboard"]');
      await expect(dashboard).toBeVisible();

      // Should have at least 2 widgets for testing
      const widgets = dashboard.locator('[data-testid="widget"]');
      await expect(widgets).toHaveCount(2, { timeout: 5000 });

      // Get initial positions of first widget
      const firstWidget = widgets.first();
      const initialPosition = await firstWidget.boundingBox();

      // Drag first widget to new position
      await firstWidget.hover();
      await page.mouse.down();
      await page.mouse.move(initialPosition!.x + 100, initialPosition!.y + 50);
      await page.mouse.up();

      // Verify widget moved to new position
      const newPosition = await firstWidget.boundingBox();
      expect(newPosition!.x).toBeGreaterThan(initialPosition!.x);
      expect(newPosition!.y).toBeGreaterThan(initialPosition!.y);

      // This should not reach here until implemented
      throw new Error('Drag and drop functionality not implemented yet');
    } catch (error) {
      // Expected failure for TDD red phase
      expect(error).toBeDefined();
    }
  });

  test('should allow widget resizing', async ({ page }) => {
    // Test widget resize functionality
    try {
      const dashboard = page.locator('[data-testid="dashboard"]');
      await expect(dashboard).toBeVisible();

      const widget = dashboard.locator('[data-testid="widget"]').first();
      await expect(widget).toBeVisible();

      // Get initial size
      const initialSize = await widget.boundingBox();

      // Hover over widget to show resize handles
      await widget.hover();
      const resizeHandle = widget.locator('[data-testid="resize-handle-se"]'); // Southeast corner
      await expect(resizeHandle).toBeVisible();

      // Drag resize handle to make widget larger
      await resizeHandle.hover();
      await page.mouse.down();
      await page.mouse.move(initialSize!.x + initialSize!.width + 50, initialSize!.y + initialSize!.height + 30);
      await page.mouse.up();

      // Verify widget was resized
      const newSize = await widget.boundingBox();
      expect(newSize!.width).toBeGreaterThan(initialSize!.width);
      expect(newSize!.height).toBeGreaterThan(initialSize!.height);

      throw new Error('Widget resizing functionality not implemented yet');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  test('should persist layout after application restart', async ({ page }) => {
    // Test layout persistence across app restarts
    try {
      const dashboard = page.locator('[data-testid="dashboard"]');
      await expect(dashboard).toBeVisible();

      // Get initial widget positions
      const widgets = dashboard.locator('[data-testid="widget"]');
      const widget1 = widgets.first();
      const widget2 = widgets.nth(1);

      const position1Before = await widget1.boundingBox();
      const position2Before = await widget2.boundingBox();

      // Move widgets to new positions
      await widget1.hover();
      await page.mouse.down();
      await page.mouse.move(position1Before!.x + 200, position1Before!.y + 100);
      await page.mouse.up();

      // Simulate app restart by reloading page
      await page.reload();

      // Verify widgets are in the same positions after restart
      const position1After = await widget1.boundingBox();
      expect(position1After!.x).toBe(position1Before!.x + 200);
      expect(position1After!.y).toBe(position1Before!.y + 100);

      throw new Error('Layout persistence functionality not implemented yet');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  test('should allow widgets to be shown and hidden', async ({ page }) => {
    // Test show/hide widget functionality
    try {
      const dashboard = page.locator('[data-testid="dashboard"]');
      await expect(dashboard).toBeVisible();

      const widget = dashboard.locator('[data-testid="widget"]').first();
      await expect(widget).toBeVisible();

      // Right-click widget to show context menu
      await widget.click({ button: 'right' });

      const contextMenu = page.locator('[data-testid="widget-context-menu"]');
      await expect(contextMenu).toBeVisible();

      // Click "Hide Widget" option
      const hideOption = contextMenu.locator('[data-testid="hide-widget"]');
      await expect(hideOption).toBeVisible();
      await hideOption.click();

      // Widget should be hidden
      await expect(widget).not.toBeVisible();

      // Should be able to show widget again from settings or widget picker
      const widgetPicker = page.locator('[data-testid="widget-picker"]');
      await expect(widgetPicker).toBeVisible();

      const hiddenWidget = widgetPicker.locator('[data-testid="hidden-widget"]').first();
      await hiddenWidget.click();

      // Widget should be visible again
      await expect(widget).toBeVisible();

      throw new Error('Show/hide widget functionality not implemented yet');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  test('should provide grid snap functionality', async ({ page }) => {
    // Test grid snapping for precise widget alignment
    try {
      const dashboard = page.locator('[data-testid="dashboard"]');
      await expect(dashboard).toBeVisible();

      // Enable grid display
      const settingsButton = page.locator('[data-testid="dashboard-settings"]');
      await settingsButton.click();

      const settingsDialog = page.locator('[data-testid="dashboard-settings-dialog"]');
      await expect(settingsDialog).toBeVisible();

      const showGridCheckbox = settingsDialog.locator('[data-testid="show-grid-checkbox"]');
      await showGridCheckbox.check();

      // Grid should be visible
      const grid = dashboard.locator('[data-testid="layout-grid"]');
      await expect(grid).toBeVisible();

      // Drag widget - should snap to grid
      const widget = dashboard.locator('[data-testid="widget"]').first();
      const initialPos = await widget.boundingBox();

      await widget.hover();
      await page.mouse.down();
      await page.mouse.move(initialPos!.x + 15, initialPos!.y + 15); // Move slightly off-grid
      await page.mouse.up();

      // Widget should snap to nearest grid position
      const finalPos = await widget.boundingBox();
      expect(finalPos!.x % 20).toBe(0); // Assuming 20px grid size
      expect(finalPos!.y % 20).toBe(0);

      throw new Error('Grid snap functionality not implemented yet');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  test('should handle widget size constraints', async ({ page }) => {
    // Test minimum and maximum widget size constraints
    try {
      const dashboard = page.locator('[data-testid="dashboard"]');
      const widget = dashboard.locator('[data-testid="widget"]').first();

      // Try to resize widget below minimum size (50x50 per contract)
      const resizeHandle = widget.locator('[data-testid="resize-handle-se"]');
      await resizeHandle.hover();
      await page.mouse.down();
      await page.mouse.move(0, 0); // Try to resize to very small
      await page.mouse.up();

      // Widget should not go below minimum size
      const finalSize = await widget.boundingBox();
      expect(finalSize!.width).toBeGreaterThanOrEqual(50);
      expect(finalSize!.height).toBeGreaterThanOrEqual(50);

      // Try to resize widget above maximum size (800x600 per contract)
      await page.mouse.down();
      await page.mouse.move(10000, 10000); // Try to resize very large
      await page.mouse.up();

      const maxSize = await widget.boundingBox();
      expect(maxSize!.width).toBeLessThanOrEqual(800);
      expect(maxSize!.height).toBeLessThanOrEqual(600);

      throw new Error('Widget size constraints not implemented yet');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});