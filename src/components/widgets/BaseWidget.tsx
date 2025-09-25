import React, { ReactNode, useState, useRef, useCallback, useEffect } from 'react';
import { useDrag } from 'react-dnd';
import { Widget } from '../../models/Widget';

export interface BaseWidgetProps {
  widget: Widget;
  onMove?: (id: string, x: number, y: number) => void;
  onResize?: (id: string, width: number, height: number) => void;
  onDelete?: (id: string) => void;
  onToggleVisibility?: (id: string) => void;
  onEdit?: (id: string) => void;
  onClick?: () => void;
  isEditing?: boolean;
  className?: string;
  children: ReactNode;
  onDragStart?: (widgetId: string) => void;
  onDragEnd?: (widgetId: string) => void;
  draggedWidget?: string | null;
}

export const BaseWidget: React.FC<BaseWidgetProps> = ({
  widget,
  onMove,
  onResize,
  onDelete: _onDelete,
  onToggleVisibility: _onToggleVisibility,
  onEdit: _onEdit,
  onClick,
  isEditing = false,
  className = '',
  children,
  onDragStart,
  onDragEnd,
  draggedWidget,
}) => {
  console.log(`🏗️ BaseWidget ${widget.id} rendered - Edit Mode: ${isEditing}`);
  console.log(`🔧 BaseWidget ${widget.id} drag props:`, {
    onDragStart: !!onDragStart,
    onDragEnd: !!onDragEnd,
    draggedWidget,
    pointerEventsWillBe: draggedWidget && draggedWidget !== widget.id ? 'none' : 'auto'
  });
  // Force recompilation trigger

  const [showControls, setShowControls] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isDragStarted, setIsDragStarted] = useState(false);
  const resizeRef = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag({
    type: 'widget',
    item: { id: widget.id, type: widget.type },
    canDrag: () => {
      console.log(
        `🔍 canDrag check for ${widget.id}: isEditing=${isEditing}, !isResizing=${!isResizing}, result=${isEditing && !isResizing}`
      );
      return isEditing && !isResizing;
    },
    collect: monitor => ({
      isDragging: monitor.isDragging(),
    }),
  });

  // Track drag state changes with useEffect
  useEffect(() => {
    if (isDragging && !isDragStarted) {
      console.log(`🎯 Drag BEGIN for widget ${widget.id}:`, {
        position: widget.position,
      });
      setIsDragStarted(true);
      onDragStart?.(widget.id);
    } else if (!isDragging && isDragStarted) {
      console.log(`🎯 Drag END for widget ${widget.id}`);
      setIsDragStarted(false);
      onDragEnd?.(widget.id);
      // Note: Position updates are now handled by the Dashboard drop target
    }
  }, [isDragging, isDragStarted, widget.id, widget.position, onDragStart, onDragEnd]);

  const handleResizeStart = useCallback(
    (e: React.MouseEvent) => {
      if (!isEditing) return;
      e.preventDefault();
      e.stopPropagation();
      setIsResizing(true);

      const startX = e.clientX;
      const startY = e.clientY;
      const startWidth = widget.size.width;
      const startHeight = widget.size.height;

      const handleMouseMove = (e: MouseEvent) => {
        const newWidth = Math.max(100, startWidth + (e.clientX - startX));
        const newHeight = Math.max(80, startHeight + (e.clientY - startY));
        if (onResize) {
          onResize(widget.id, newWidth, newHeight);
        }
      };

      const handleMouseUp = () => {
        setIsResizing(false);
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    },
    [isEditing, widget.id, widget.size, onResize]
  );

  const handleMouseEnter = () => {
    if (isEditing) {
      setShowControls(true);
    }
  };

  const handleMouseLeave = () => {
    setShowControls(false);
  };

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      console.log(`🖱️ Click on widget ${widget.id}`);
      // Only trigger onClick if we're not dragging and not resizing
      if (!isDragStarted && !isResizing && onClick) {
        onClick();
      }
    },
    [isDragStarted, isResizing, onClick]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      console.log(
        `⬇️ MouseDown on widget ${widget.id} - Edit Mode: ${isEditing}`
      );
    },
    [widget.id, isEditing]
  );

  const baseClasses = `
    relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700
    rounded-lg shadow-sm hover:shadow-md transition-all duration-200
    ${isEditing ? 'cursor-move border-blue-300' : ''}
    ${!widget.isVisible ? 'opacity-50' : ''}
    ${isDragging ? 'opacity-30' : ''}
    ${isResizing ? 'shadow-xl border-blue-500' : ''}
    ${className}
  `;

  return (
    <div
      ref={drag}
      className={`${baseClasses} flex flex-col`}
      style={{
        width: widget.size.width,
        height: widget.size.height,
        position: 'absolute',
        transform: `translate(${widget.position.x}px, ${widget.position.y}px)`,
        // Disable pointer events for non-dragged widgets when any widget is being dragged
        // This allows the dashboard drop zone to receive mouse events in "empty" areas
        pointerEvents: draggedWidget && draggedWidget !== widget.id ? 'none' : 'auto',
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      data-widget-id={widget.id}
      data-widget-type={widget.type}
    >
      {/* Widget Header */}
      <div className="p-3 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 capitalize">
            {widget.type}
          </h3>
          <div className="flex items-center gap-2">
            {/* Loading indicator placeholder */}
            <div
              className="w-2 h-2 bg-green-400 rounded-full"
              title="Connected"
            />
          </div>
        </div>
      </div>

      {/* Widget Content */}
      <div className="p-3 flex-1 overflow-hidden">{children}</div>

      {/* Resize Handle - only visible in edit mode */}
      {isEditing && (
        <div
          ref={resizeRef}
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize z-30"
          onMouseDown={handleResizeStart}
        >
          <div className="w-full h-full bg-blue-500 opacity-75 hover:opacity-100 rounded-tl-lg flex items-center justify-center">
            <div className="w-2 h-2 border-r-2 border-b-2 border-white rotate-45" />
          </div>
        </div>
      )}
    </div>
  );
};

export default BaseWidget;
