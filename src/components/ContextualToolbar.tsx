import React, { useMemo } from 'react';
import { Widget } from '../models/Widget';

interface ContextualToolbarProps {
  selectedWidget: Widget;
  onEdit?: (id: string) => void;
  onToggleVisibility?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export const ContextualToolbar: React.FC<ContextualToolbarProps> = ({
  selectedWidget,
  onEdit,
  onToggleVisibility,
  onDelete,
}) => {
  // Calculate smart positioning based on widget location
  const toolbarPosition = useMemo(() => {
    const { x, y, width, height } = {
      x: selectedWidget.position.x,
      y: selectedWidget.position.y,
      width: selectedWidget.size.width,
      height: selectedWidget.size.height,
    };

    // Determine best position based on available space
    // Try right side first (desktop-optimized), then left, then top/bottom
    const screenWidth = window.innerWidth;
    const toolbarWidth = 200; // Approximate toolbar width

    let left = x + width + 12; // 12px gap
    let top = y;

    // If toolbar would go off-screen on right, try left side
    if (left + toolbarWidth > screenWidth) {
      left = x - toolbarWidth - 12;
    }

    // If still off-screen, position above or below
    if (left < 12) {
      left = x;
      top = y - 60; // Position above

      // If above goes off-screen, position below
      if (top < 12) {
        top = y + height + 12;
      }
    }

    return {
      left: Math.max(12, left),
      top: Math.max(12, top),
    };
  }, [selectedWidget.position, selectedWidget.size]);

  return (
    <div
      className="absolute z-40 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-2"
      style={{
        left: toolbarPosition.left,
        top: toolbarPosition.top,
      }}
    >
      <div className="flex flex-col gap-1 min-w-[160px]">
        {/* Toolbar Header */}
        <div className="px-2 py-1 border-b border-gray-200 dark:border-gray-700">
          <div className="text-xs font-medium text-gray-700 dark:text-gray-300 capitalize">
            {selectedWidget.type} Widget
          </div>
        </div>

        {/* Toolbar Actions */}
        <div className="flex flex-col gap-1">
          <button
            onClick={() => onEdit?.(selectedWidget.id)}
            className="flex items-center gap-2 px-3 py-2 text-sm text-left hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
          >
            <span className="text-blue-500">✎</span>
            Edit Settings
          </button>

          <button
            onClick={() => onToggleVisibility?.(selectedWidget.id)}
            className="flex items-center gap-2 px-3 py-2 text-sm text-left hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
          >
            <span
              className={
                selectedWidget.isVisible ? 'text-yellow-500' : 'text-gray-500'
              }
            >
              {selectedWidget.isVisible ? '👁' : '👁‍🗨'}
            </span>
            {selectedWidget.isVisible ? 'Hide Widget' : 'Show Widget'}
          </button>

          <button
            onClick={() => onDelete?.(selectedWidget.id)}
            className="flex items-center gap-2 px-3 py-2 text-sm text-left hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 rounded-md transition-colors"
          >
            <span>×</span>
            Delete Widget
          </button>
        </div>

        {/* Widget Info */}
        <div className="px-2 py-1 border-t border-gray-200 dark:border-gray-700 mt-1">
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {selectedWidget.size.width} × {selectedWidget.size.height}
          </div>
        </div>
      </div>

      {/* Arrow pointing to widget */}
      <div
        className="absolute w-3 h-3 bg-white dark:bg-gray-800 border-l border-t border-gray-200 dark:border-gray-700 transform rotate-45"
        style={{
          left:
            toolbarPosition.left >
            selectedWidget.position.x + selectedWidget.size.width
              ? -6 // Left arrow (toolbar on right)
              : toolbarPosition.top === selectedWidget.position.y
                ? 12 // Top arrow (toolbar below)
                : '50%', // Center arrow
          top:
            toolbarPosition.left >
            selectedWidget.position.x + selectedWidget.size.width
              ? 20 // Right side arrow
              : toolbarPosition.top < selectedWidget.position.y
                ? '100%' // Below arrow
                : -6, // Above arrow
        }}
      />
    </div>
  );
};

export default ContextualToolbar;
