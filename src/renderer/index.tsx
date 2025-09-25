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
    console.log(`🔄 handleWidgetMove called: id=${id}, x=${x}, y=${y}`);
    setWidgets(prev => {
      const newWidgets = prev.map(widget =>
        widget.id === id
          ? { ...widget, position: { x, y }, updatedAt: new Date() }
          : widget
      );
      console.log(`✅ State updated for widget ${id}`);
      return newWidgets;
    });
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
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Integrated Application Header */}
      <header className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-200 shadow-sm px-6 py-4 flex items-center justify-between min-h-[64px]">
        {/* Left Section - App Identity */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white text-sm font-bold">D</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
              Dashboard
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full border">
            <span className="text-base">🌤️</span>
            <span className="font-medium">Connected</span>
          </div>
        </div>

        {/* Center Section - Status Indicators */}
        <div className="flex items-center gap-3">
          {isEditMode && (
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-2 rounded-full text-sm font-medium shadow-sm">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
              Edit Mode Active
            </div>
          )}
        </div>

        {/* Right Section - Controls */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full border font-medium">
            {widgets.length} widget{widgets.length !== 1 ? 's' : ''}
          </div>

          {isEditMode && (
            <button
              onClick={() => handleAddWidget('stocks', { x: 100, y: 100 })}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-full text-sm font-medium transition-all duration-200 shadow-sm hover:shadow-md"
              title="Add new widget"
            >
              <span className="text-lg">+</span>
              <span className="hidden sm:inline">Add Widget</span>
            </button>
          )}

          <button
            onClick={() => setIsEditMode(!isEditMode)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 shadow-sm hover:shadow-md ${
              isEditMode
                ? 'bg-blue-500 text-white hover:bg-blue-600'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            {isEditMode ? 'Exit Edit' : 'Edit Mode'}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto">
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
          className="min-h-full"
        />
      </main>
    </div>
  );
}

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
