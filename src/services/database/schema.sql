-- SQLite database schema for Windows Dashboard
-- This file defines the database structure for the application

-- User preferences (singleton table)
CREATE TABLE IF NOT EXISTS user_preferences (
  id TEXT PRIMARY KEY DEFAULT 'main',
  data TEXT NOT NULL,  -- JSON blob containing preferences
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Widget configurations
CREATE TABLE IF NOT EXISTS widgets (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('stocks', 'sports', 'weather', 'quotes', 'daylight')),
  position_x INTEGER NOT NULL DEFAULT 0,
  position_y INTEGER NOT NULL DEFAULT 0,
  width INTEGER NOT NULL DEFAULT 200,
  height INTEGER NOT NULL DEFAULT 150,
  is_visible BOOLEAN DEFAULT TRUE,
  config TEXT NOT NULL,  -- JSON blob containing widget-specific config
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- API response cache
CREATE TABLE IF NOT EXISTS cache_entries (
  id TEXT PRIMARY KEY,
  widget_id TEXT NOT NULL,
  data_type TEXT NOT NULL,
  data TEXT NOT NULL,  -- JSON blob containing cached API response
  cached_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  FOREIGN KEY (widget_id) REFERENCES widgets(id) ON DELETE CASCADE
);

-- API call logging for debugging and rate limiting
CREATE TABLE IF NOT EXISTS api_call_logs (
  id TEXT PRIMARY KEY,
  api_endpoint TEXT NOT NULL,
  request_url TEXT NOT NULL,
  status_code INTEGER NOT NULL,
  response_time INTEGER NOT NULL,  -- milliseconds
  called_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  error_message TEXT
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_cache_expiry ON cache_entries(expires_at);
CREATE INDEX IF NOT EXISTS idx_cache_widget ON cache_entries(widget_id);
CREATE INDEX IF NOT EXISTS idx_api_logs_endpoint ON api_call_logs(api_endpoint, called_at);
CREATE INDEX IF NOT EXISTS idx_widgets_visible ON widgets(is_visible);
CREATE INDEX IF NOT EXISTS idx_widgets_type ON widgets(type);

-- Insert default user preferences
INSERT OR IGNORE INTO user_preferences (id, data) VALUES (
  'main',
  '{"dashboardLayout":{"gridSize":20,"showGrid":false,"darkMode":false},"systemIntegration":{"startWithWindows":false,"minimizeToTray":true,"showNotifications":true},"refreshIntervals":{"stocks":5,"sports":15,"weather":30,"quotes":60},"apiKeys":{},"lastWindowState":{"width":1200,"height":800,"x":100,"y":100,"isMaximized":false}}'
);