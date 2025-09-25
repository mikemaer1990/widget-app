import React, { useState, useCallback, useRef } from 'react';
import { DndProvider, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Widget, WidgetType } from '../models/Widget';
import {
  StockConfig,
  WeatherConfig,
  SportsConfig,
  QuotesConfig,
  DaylightConfig,
} from '../models/WidgetConfig';
import { UserPreferences } from '../models/UserPreferences';
import StockWidget from './widgets/StockWidget';
import WeatherWidget from './widgets/WeatherWidget';
import SportsWidget from './widgets/SportsWidget';
import QuotesWidget from './widgets/QuotesWidget';
import DaylightWidget from './widgets/DaylightWidget';
import ContextualToolbar from './ContextualToolbar';

export interface DashboardProps {
  widgets: Widget[];
  preferences: UserPreferences;
  isEditMode: boolean;
  onWidgetMove?: (id: string, x: number, y: number) => void;
  onWidgetResize?: (id: string, width: number, height: number) => void;
  onWidgetDelete?: (id: string) => void;
  onWidgetToggleVisibility?: (id: string) => void;
  onWidgetEdit?: (id: string) => void;
  onAddWidget?: (type: WidgetType, position: { x: number; y: number }) => void;
  className?: string;
}

const DashboardContent: React.FC<DashboardProps> = ({
  widgets,
  preferences,
  isEditMode,
  onWidgetMove,
  onWidgetResize,
  onWidgetDelete,
  onWidgetToggleVisibility,
  onWidgetEdit,
  onAddWidget,
  className = '',
}) => {
  const [selectedWidget, setSelectedWidget] = useState<string | null>(null);
  const [draggedWidget, setDraggedWidget] = useState<string | null>(null);

  const dashboardRef = useRef<HTMLDivElement>(null);
  const gridSize = preferences.dashboardLayout.gridSize;

  const [{ isOver, canDrop }, drop] = useDrop(
    () => ({
      accept: 'widget',
      canDrop: () => isEditMode,
      drop: (item, monitor) => {
        console.log('🎯 Dashboard drop triggered!', {
          item,
          canDrop: monitor.canDrop(),
          isOver: monitor.isOver(),
          didDrop: monitor.didDrop(),
          clientOffset: monitor.getClientOffset(),
          sourceClientOffset: monitor.getSourceClientOffset(),
        });

        // Handle drops on dashboard (removed monitor.didDrop() check for empty area support)
        if (dashboardRef.current && onWidgetMove && item.id) {
          const sourceOffset = monitor.getSourceClientOffset();
          if (sourceOffset) {
            // Get dashboard bounds
            const dashboardRect = dashboardRef.current.getBoundingClientRect();

            console.log('📍 Dashboard bounds:', {
              dashboardRect,
              sourceOffset,
              dashboardElement: dashboardRef.current,
            });

            // Calculate new position based on mouse position relative to dashboard
            const newX = Math.max(
              0,
              Math.round((sourceOffset.x - dashboardRect.left) / gridSize) *
                gridSize
            );
            const newY = Math.max(
              0,
              Math.round((sourceOffset.y - dashboardRect.top) / gridSize) *
                gridSize
            );

            console.log(
              `📦 Dashboard drop: Moving widget ${item.id} to`,
              { x: newX, y: newY },
              `sourceOffset:`,
              sourceOffset,
              `dashboardRect:`,
              dashboardRect
            );
            onWidgetMove(item.id, newX, newY);
          }
        }
        return { droppedOnDashboard: true };
      },
      collect: monitor => {
        const result = {
          isOver: monitor.isOver(),
          canDrop: monitor.canDrop(),
        };

        // Debug logging for drop zone states
        if (result.isOver && result.canDrop) {
          console.log('🔵 Drop zone ACTIVE:', result);
        } else if (result.isOver) {
          console.log('🟡 Over drop zone but canDrop is false:', result);
        }

        return result;
      },
    }),
    [widgets, onWidgetMove, isEditMode, gridSize]
  );

  // Combine refs for the dashboard element
  const combinedRef = useCallback(
    (node: HTMLDivElement) => {
      dashboardRef.current = node;
      drop(node);
    },
    [drop]
  );

  const showGrid = preferences.dashboardLayout.showGrid && isEditMode;
  const darkMode = preferences.dashboardLayout.darkMode;

  // Filter visible widgets
  const visibleWidgets = widgets.filter(
    widget => widget.isVisible || isEditMode
  );

  const handleWidgetClick = useCallback(
    (widgetId: string) => {
      if (isEditMode) {
        setSelectedWidget(selectedWidget === widgetId ? null : widgetId);
      }
    },
    [isEditMode, selectedWidget]
  );

  const handleDashboardClick = useCallback(
    (event: React.MouseEvent) => {
      if (isEditMode && event.target === event.currentTarget) {
        setSelectedWidget(null);
      }
    },
    [isEditMode]
  );

  const handleDashboardDoubleClick = useCallback(
    (event: React.MouseEvent) => {
      if (isEditMode && onAddWidget && event.target === event.currentTarget) {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = Math.round((event.clientX - rect.left) / gridSize) * gridSize;
        const y = Math.round((event.clientY - rect.top) / gridSize) * gridSize;

        // Default to stock widget for now - in a real app, you'd show a picker
        onAddWidget('stocks', { x, y });
      }
    },
    [isEditMode, onAddWidget, gridSize]
  );

  const handleWidgetDragStart = useCallback((widgetId: string) => {
    setDraggedWidget(widgetId);
    console.log('🌍 Global drag started for widget:', widgetId);
  }, []);

  const handleWidgetDragEnd = useCallback((widgetId: string) => {
    setDraggedWidget(null);
    console.log('🌍 Global drag ended for widget:', widgetId);
  }, []);

  const renderWidget = (widget: Widget) => {
    const commonProps = {
      key: widget.id,
      widget,
      isEditing: isEditMode,
      onMove: onWidgetMove,
      onResize: onWidgetResize,
      onDelete: onWidgetDelete,
      onToggleVisibility: onWidgetToggleVisibility,
      onEdit: onWidgetEdit,
      onClick: () => handleWidgetClick(widget.id),
      onDragStart: handleWidgetDragStart,
      onDragEnd: handleWidgetDragEnd,
      draggedWidget,
      className:
        selectedWidget === widget.id
          ? 'ring-2 ring-blue-500 ring-offset-2 shadow-lg transform scale-105'
          : '',
    };

    switch (widget.type) {
      case 'stocks':
        return (
          <StockWidget
            {...commonProps}
            widget={widget as Widget & { config: StockConfig }}
            apiKey={preferences.apiKeys.alphaVantage}
          />
        );

      case 'weather':
        return (
          <WeatherWidget
            {...commonProps}
            widget={widget as Widget & { config: WeatherConfig }}
            apiKey={preferences.apiKeys.openWeatherMap}
          />
        );

      case 'sports':
        return (
          <SportsWidget
            {...commonProps}
            widget={widget as Widget & { config: SportsConfig }}
          />
        );

      case 'quotes':
        return (
          <QuotesWidget
            {...commonProps}
            widget={widget as Widget & { config: QuotesConfig }}
          />
        );

      case 'daylight':
        return (
          <DaylightWidget
            {...commonProps}
            widget={widget as Widget & { config: DaylightConfig }}
          />
        );

      default:
        return (
          <div
            key={widget.id}
            className="p-4 bg-red-100 border border-red-300 rounded"
            style={{
              position: 'absolute',
              left: widget.position.x,
              top: widget.position.y,
              width: widget.size.width,
              height: widget.size.height,
            }}
          >
            Unknown widget type: {widget.type}
          </div>
        );
    }
  };

  const gridStyle: React.CSSProperties = showGrid
    ? {
        backgroundImage: `
          linear-gradient(to right, rgba(0,0,0,0.1) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(0,0,0,0.1) 1px, transparent 1px)
        `,
        backgroundSize: `${gridSize}px ${gridSize}px`,
      }
    : {};

  const dashboardClasses = `
    relative w-full h-full min-h-screen p-6
    ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'}
    ${isEditMode ? 'cursor-crosshair' : ''}
    ${isOver && canDrop && isEditMode ? 'bg-green-100 dark:bg-green-900 border-2 border-green-500 border-dashed' : ''}
    ${isOver && !canDrop && isEditMode ? 'bg-red-100 dark:bg-red-900 border-2 border-red-500 border-dashed' : ''}
    ${className}
  `;

  // Add debugging info
  React.useEffect(() => {
    if (isEditMode) {
      console.log('🎛️  Dashboard states:', { isOver, canDrop, isEditMode });
    }
  }, [isOver, canDrop, isEditMode]);

  return (
    <div
      ref={combinedRef}
      className={dashboardClasses}
      style={gridStyle}
      onClick={handleDashboardClick}
      onDoubleClick={handleDashboardDoubleClick}
      data-dashboard="true"
    >
      {/* Contextual Toolbar for Selected Widget */}
      {isEditMode && selectedWidget && (
        <ContextualToolbar
          selectedWidget={widgets.find(w => w.id === selectedWidget)!}
          onEdit={onWidgetEdit}
          onToggleVisibility={onWidgetToggleVisibility}
          onDelete={onWidgetDelete}
        />
      )}

      {/* Widgets */}
      {visibleWidgets.map(renderWidget)}

      {/* Empty State */}
      {visibleWidgets.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-gray-500 dark:text-gray-400">
            <div className="text-6xl mb-4">📊</div>
            <div className="text-xl font-medium mb-2">No widgets yet</div>
            <div className="text-sm">
              {isEditMode
                ? 'Double-click anywhere to add your first widget'
                : 'Enable edit mode to add widgets'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const Dashboard: React.FC<DashboardProps> = props => {
  return (
    <DndProvider backend={HTML5Backend}>
      <DashboardContent {...props} />
    </DndProvider>
  );
};

export default Dashboard;
