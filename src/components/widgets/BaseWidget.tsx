import React, { ReactNode, useState, useRef, useCallback } from 'react';
import { useDrag } from 'react-dnd';
import { Widget } from '../../models/Widget';

export interface BaseWidgetProps {
  widget: Widget;
  onMove?: (id: string, x: number, y: number) => void;
  onResize?: (id: string, width: number, height: number) => void;
  onDelete?: (id: string) => void;
  onToggleVisibility?: (id: string) => void;
  onEdit?: (id: string) => void;
  isEditing?: boolean;
  className?: string;
  children: ReactNode;
}

export const BaseWidget: React.FC<BaseWidgetProps> = ({
  widget,
  onMove,
  onResize,
  onDelete,
  onToggleVisibility,
  onEdit,
  isEditing = false,
  className = '',
  children,
}) => {
  const [showControls, setShowControls] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const resizeRef = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: 'widget',
      item: { id: widget.id, type: widget.type },
      canDrag: isEditing && !isResizing,
      collect: monitor => ({
        isDragging: monitor.isDragging(),
      }),
      end: (item, monitor) => {
        if (!monitor.didDrop()) return;
        const delta = monitor.getDifferenceFromInitialOffset();
        if (delta && onMove) {
          const newX = Math.max(0, widget.position.x + delta.x);
          const newY = Math.max(0, widget.position.y + delta.y);
          onMove(widget.id, newX, newY);
        }
      },
    }),
    [isEditing, widget.position, onMove, widget.id, widget.type, isResizing]
  );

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
        left: widget.position.x,
        top: widget.position.y,
        width: widget.size.width,
        height: widget.size.height,
        position: 'absolute',
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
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
