import React, { useState, useCallback } from 'react';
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

  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: 'widget',
      drop: (_item: { id: string; type: string }, _monitor) => {
        // This will be handled by the widget's end callback
        return { moved: true };
      },
      collect: monitor => ({
        isOver: monitor.isOver(),
      }),
    }),
    []
  );

  const gridSize = preferences.dashboardLayout.gridSize;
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
      className:
        selectedWidget === widget.id
          ? 'ring-2 ring-blue-500 ring-offset-2 shadow-lg transform scale-105'
          : '',
    };

    const handleClick = () => handleWidgetClick(widget.id);

    switch (widget.type) {
      case 'stocks':
        return (
          <div key={widget.id} onClick={handleClick}>
            <StockWidget
              {...commonProps}
              widget={widget as Widget & { config: StockConfig }}
              apiKey={preferences.apiKeys.alphaVantage}
            />
          </div>
        );

      case 'weather':
        return (
          <div key={widget.id} onClick={handleClick}>
            <WeatherWidget
              {...commonProps}
              widget={widget as Widget & { config: WeatherConfig }}
              apiKey={preferences.apiKeys.openWeatherMap}
            />
          </div>
        );

      case 'sports':
        return (
          <div key={widget.id} onClick={handleClick}>
            <SportsWidget
              {...commonProps}
              widget={widget as Widget & { config: SportsConfig }}
            />
          </div>
        );

      case 'quotes':
        return (
          <div key={widget.id} onClick={handleClick}>
            <QuotesWidget
              {...commonProps}
              widget={widget as Widget & { config: QuotesConfig }}
            />
          </div>
        );

      case 'daylight':
        return (
          <div key={widget.id} onClick={handleClick}>
            <DaylightWidget
              {...commonProps}
              widget={widget as Widget & { config: DaylightConfig }}
            />
          </div>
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
    relative min-h-screen overflow-hidden
    ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'}
    ${isEditMode ? 'cursor-crosshair' : ''}
    ${isOver && isEditMode ? 'bg-blue-50 dark:bg-blue-900' : ''}
    ${className}
  `;

  return (
    <div
      ref={drop}
      className={dashboardClasses}
      style={gridStyle}
      onClick={handleDashboardClick}
      onDoubleClick={handleDashboardDoubleClick}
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


      {/* Widget Count Display */}
      {isEditMode && (
        <div className="fixed top-4 right-4 z-50 bg-gray-800 text-white px-3 py-2 rounded-lg shadow-lg">
          <div className="text-sm">
            {visibleWidgets.length} widget
            {visibleWidgets.length !== 1 ? 's' : ''}
            {selectedWidget && (
              <span className="ml-2 text-blue-300">• 1 selected</span>
            )}
          </div>
        </div>
      )}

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
