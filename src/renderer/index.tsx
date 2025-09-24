import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Dashboard from '../components/Dashboard';
import {
  sampleWidgets,
  samplePreferences,
  createSampleWidget,
} from '../data/sampleData';
import { Widget, WidgetType } from '../models/Widget';
import './styles.css';

function App() {
  const [widgets, setWidgets] = useState<Widget[]>(sampleWidgets);
  const [preferences] = useState(samplePreferences);
  const [isEditMode, setIsEditMode] = useState(false);

  const handleWidgetMove = (id: string, x: number, y: number) => {
    setWidgets(prev =>
      prev.map(widget =>
        widget.id === id
          ? { ...widget, position: { x, y }, updatedAt: new Date() }
          : widget
      )
    );
  };

  const handleWidgetResize = (id: string, width: number, height: number) => {
    setWidgets(prev =>
      prev.map(widget =>
        widget.id === id
          ? { ...widget, size: { width, height }, updatedAt: new Date() }
          : widget
      )
    );
  };

  const handleWidgetDelete = (id: string) => {
    setWidgets(prev => prev.filter(widget => widget.id !== id));
  };

  const handleWidgetToggleVisibility = (id: string) => {
    setWidgets(prev =>
      prev.map(widget =>
        widget.id === id
          ? { ...widget, isVisible: !widget.isVisible, updatedAt: new Date() }
          : widget
      )
    );
  };

  const handleWidgetEdit = (id: string) => {
    console.log('Edit widget:', id);
    // TODO: Open widget configuration modal
  };

  const handleAddWidget = (
    type: WidgetType,
    position: { x: number; y: number }
  ) => {
    const newWidget = createSampleWidget(type, position);
    setWidgets(prev => [...prev, newWidget]);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Controls */}
      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-white shadow-lg rounded-lg px-4 py-2 flex items-center gap-4">
        <h1 className="text-lg font-semibold text-gray-900">
          Windows Dashboard
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEditMode(!isEditMode)}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              isEditMode
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {isEditMode ? 'Exit Edit' : 'Edit Mode'}
          </button>

          {isEditMode && (
            <button
              onClick={() => handleAddWidget('stocks', { x: 100, y: 100 })}
              className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded-md text-sm font-medium transition-colors"
              title="Add new widget"
            >
              + Add Widget
            </button>
          )}

          <div className="text-sm text-gray-500">{widgets.length} widgets</div>
        </div>
      </div>

      {/* Dashboard */}
      <Dashboard
        widgets={widgets}
        preferences={preferences}
        isEditMode={isEditMode}
        onWidgetMove={handleWidgetMove}
        onWidgetResize={handleWidgetResize}
        onWidgetDelete={handleWidgetDelete}
        onWidgetToggleVisibility={handleWidgetToggleVisibility}
        onWidgetEdit={handleWidgetEdit}
        onAddWidget={handleAddWidget}
        className="pt-20"
      />

      {/* Instructions */}
      <div className="fixed bottom-4 left-4 bg-white shadow-lg rounded-lg p-4 max-w-sm">
        <h3 className="font-medium text-gray-900 mb-2">Instructions</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Toggle &ldquo;Edit Mode&rdquo; to move and resize widgets</li>
          <li>• In edit mode, click widgets to select them</li>
          <li>• Double-click empty space to add widgets</li>
          <li>• Drag widgets to move them</li>
          <li>• Drag resize handles to change size</li>
        </ul>
        <div className="mt-3 text-xs text-gray-500">
          Note: Add API keys in the sample data to see live data
        </div>
      </div>
    </div>
  );
}

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
