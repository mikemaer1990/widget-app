import React, { useRef, useState } from 'react';
import { useDrag, useDrop } from 'react-dnd';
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
  const [{ opacity }, drag] = useDrag(
    () => ({
      type: WIDGET_TYPE,
      item: { type: WIDGET_TYPE, id: widget.id, widget },
      canDrag: isEditMode,
      collect: monitor => ({
        opacity: monitor.isDragging() ? 0.5 : 1,
      }),
      begin: () => {
        setIsDragging(true);
      },
      end: () => {
        setIsDragging(false);
      },
    }),
    [widget, isEditMode]
  );

  // Drop functionality
  const [, drop] = useDrop(
    () => ({
      accept: WIDGET_TYPE,
      drop: (item: DragItem, monitor) => {
        if (!ref.current || !isEditMode) return;

        const delta = monitor.getDifferenceFromInitialOffset();
        if (!delta) return;

        const newX =
          Math.round((widget.position.x + delta.x) / gridSize) * gridSize;
        const newY =
          Math.round((widget.position.y + delta.y) / gridSize) * gridSize;

        // Ensure widget stays within bounds
        const boundedX = Math.max(0, newX);
        const boundedY = Math.max(0, newY);

        if (boundedX !== widget.position.x || boundedY !== widget.position.y) {
          onMove?.(widget.id, boundedX, boundedY);
        }
      },
    }),
    [widget, isEditMode, gridSize, onMove]
  );

  // Combine drag and drop refs
  drag(drop(ref));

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
