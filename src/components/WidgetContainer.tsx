import React, { useRef, useState, useEffect } from 'react';
import { useDrag } from 'react-dnd';
import { Widget } from '../models/Widget';

export interface WidgetContainerProps {
  widget: Widget;
  children: React.ReactNode;
  isEditMode: boolean;
  gridSize: number;
  onMove?: (id: string, x: number, y: number) => void;
  onResize?: (id: string, width: number, height: number) => void;
  onSelect?: (id: string) => void;
  isSelected?: boolean;
  className?: string;
  onDragStart?: (widgetId: string) => void;
  onDragEnd?: (widgetId: string) => void;
  draggedWidget?: string | null;
}

interface DragItem {
  type: string;
  id: string;
  widget: Widget;
}

const WIDGET_TYPE = 'widget';

export const WidgetContainer: React.FC<WidgetContainerProps> = ({
  widget,
  children,
  isEditMode,
  gridSize,
  onMove,
  onResize,
  onSelect,
  isSelected = false,
  className = '',
  onDragStart,
  onDragEnd,
  draggedWidget,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeStart, setResizeStart] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  // Drag functionality
  const [{ opacity }, drag] = useDrag({
    type: WIDGET_TYPE,
    item: { type: WIDGET_TYPE, id: widget.id, widget },
    canDrag: isEditMode,
    begin: () => {
      console.log('🚀 Drag started for widget:', widget.id);
      onDragStart?.(widget.id);
      return { type: WIDGET_TYPE, id: widget.id, widget };
    },
    end: (item, monitor) => {
      console.log('🏁 Drag ended for widget:', widget.id, {
        didDrop: monitor.didDrop(),
        dropResult: monitor.getDropResult(),
      });
      onDragEnd?.(widget.id);
    },
    collect: monitor => ({
      opacity: monitor.isDragging() ? 0.5 : 1,
    }),
  });

  // Track drag state changes with useEffect
  useEffect(() => {
    const newIsDragging = opacity === 0.5;
    if (newIsDragging !== isDragging) {
      setIsDragging(newIsDragging);
    }
  }, [opacity, isDragging]);

  // Only use drag ref - no drop functionality to avoid conflicts
  drag(ref);

  // Resize functionality
  const handleResizeStart = (event: React.MouseEvent) => {
    if (!isEditMode) return;

    event.preventDefault();
    event.stopPropagation();

    setIsResizing(true);
    setResizeStart({
      x: event.clientX,
      y: event.clientY,
      width: widget.size.width,
      height: widget.size.height,
    });

    const handleMouseMove = (e: MouseEvent) => {
      if (!resizeStart) return;

      const deltaX = e.clientX - resizeStart.x;
      const deltaY = e.clientY - resizeStart.y;

      const newWidth = Math.max(
        150, // Minimum width
        Math.round((resizeStart.width + deltaX) / gridSize) * gridSize
      );
      const newHeight = Math.max(
        100, // Minimum height
        Math.round((resizeStart.height + deltaY) / gridSize) * gridSize
      );

      // Maximum dimensions
      const maxWidth = 800;
      const maxHeight = 600;

      const boundedWidth = Math.min(maxWidth, newWidth);
      const boundedHeight = Math.min(maxHeight, newHeight);

      if (
        boundedWidth !== widget.size.width ||
        boundedHeight !== widget.size.height
      ) {
        onResize?.(widget.id, boundedWidth, boundedHeight);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      setResizeStart(null);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleClick = (event: React.MouseEvent) => {
    if (isEditMode) {
      event.stopPropagation();
      onSelect?.(widget.id);
    }
  };

  const containerClasses = `
    absolute transition-all duration-200 ease-in-out
    ${isEditMode ? 'cursor-move hover:shadow-lg' : ''}
    ${isSelected ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}
    ${isDragging ? 'scale-105 shadow-xl z-50' : ''}
    ${isResizing ? 'select-none' : ''}
    ${className}
  `;

  return (
    <div
      ref={ref}
      className={containerClasses}
      style={{
        left: widget.position.x,
        top: widget.position.y,
        width: widget.size.width,
        height: widget.size.height,
        opacity,
        zIndex: isDragging || isSelected ? 1000 : 1,
        // Disable pointer events for non-dragged widgets when any widget is being dragged
        // This allows the dashboard drop zone to receive mouse events in "empty" areas
        pointerEvents: draggedWidget && draggedWidget !== widget.id ? 'none' : 'auto',
      }}
      onClick={handleClick}
      data-widget-id={widget.id}
    >
      {children}

      {/* Resize Handle */}
      {isEditMode && (
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize bg-blue-500 opacity-0 hover:opacity-100 transition-opacity duration-200"
          style={{
            clipPath: 'polygon(100% 0%, 0% 100%, 100% 100%)',
          }}
          onMouseDown={handleResizeStart}
          title="Drag to resize"
        />
      )}

      {/* Selection Indicator */}
      {isSelected && isEditMode && (
        <>
          {/* Corner indicators */}
          <div className="absolute -top-1 -left-1 w-2 h-2 bg-blue-500 rounded-full" />
          <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full" />
          <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-blue-500 rounded-full" />
          <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-blue-500 rounded-full" />

          {/* Dimension indicator */}
          <div className="absolute -top-6 left-0 bg-blue-500 text-white px-1 py-0.5 rounded text-xs font-mono">
            {widget.size.width}×{widget.size.height}
          </div>
        </>
      )}

      {/* Drag Overlay */}
      {isDragging && (
        <div className="absolute inset-0 bg-blue-200 bg-opacity-30 border-2 border-blue-400 border-dashed rounded pointer-events-none" />
      )}
    </div>
  );
};

export default WidgetContainer;
