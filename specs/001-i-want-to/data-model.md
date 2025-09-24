# Data Model: Windows Desktop Dashboard

## Core Entities

### Widget
**Purpose**: Represents a configurable display component on the dashboard
```typescript
interface Widget {
  id: string;                    // Unique identifier
  type: WidgetType;              // stocks | sports | weather | quotes | daylight
  position: { x: number; y: number };
  size: { width: number; height: number };
  isVisible: boolean;
  config: WidgetConfig;          // Type-specific configuration
  lastUpdated: Date;
  isLoading: boolean;
  error?: string;
}

type WidgetType = 'stocks' | 'sports' | 'weather' | 'quotes' | 'daylight';
```

**Validation Rules**:
- id must be unique across all widgets
- position coordinates must be non-negative
- size must be within min/max bounds (50x50 to 800x600 pixels)
- type must be one of the defined WidgetType values

**Relationships**:
- Has one WidgetConfig (polymorphic based on type)
- Has many CacheEntry records

### UserPreferences
**Purpose**: Stores application-level settings and layout preferences
```typescript
interface UserPreferences {
  id: string;                    // Always "main" (singleton)
  dashboardLayout: {
    gridSize: number;            // Snap-to-grid size in pixels
    showGrid: boolean;
    darkMode: boolean;
  };
  systemIntegration: {
    startWithWindows: boolean;
    minimizeToTray: boolean;
    showNotifications: boolean;
  };
  refreshIntervals: {
    stocks: number;              // minutes
    sports: number;
    weather: number;
    quotes: number;
  };
  apiKeys: {
    alphaVantage?: string;
    openWeatherMap?: string;
  };
  lastWindowState: {
    width: number;
    height: number;
    x: number;
    y: number;
    isMaximized: boolean;
  };
}
```

**Validation Rules**:
- gridSize must be between 5 and 50 pixels
- refreshIntervals must be between 1 and 60 minutes
- window coordinates must account for screen boundaries
- API keys must be valid format when provided

### WidgetConfig (Polymorphic)

#### StockConfig
```typescript
interface StockConfig {
  trackedSymbols: string[];      // ["AAPL", "GOOGL", "MSFT"]
  displayMode: 'compact' | 'detailed';
  showAfterHours: boolean;
  sortBy: 'alphabetical' | 'performance' | 'custom';
}
```

#### SportsConfig
```typescript
interface SportsConfig {
  enabledLeagues: ('nhl' | 'mlb' | 'champions-league')[];
  favoriteTeams: string[];       // Team IDs or names
  showScoresOnly: boolean;       // vs highlights
  timeZone: string;              // For game times
}
```

#### WeatherConfig
```typescript
interface WeatherConfig {
  location: {
    city: string;
    country: string;
    lat: number;
    lng: number;
  };
  units: 'metric' | 'imperial';
  showForecast: boolean;
  forecastDays: number;          // 1-5 days
}
```

#### QuotesConfig
```typescript
interface QuotesConfig {
  enabledTypes: ('motivational' | 'funny')[];
  categories: string[];          // ["success", "wisdom", "humor"]
  rotationInterval: number;      // minutes
  showAuthor: boolean;
}
```

#### DaylightConfig
```typescript
interface DaylightConfig {
  location: {
    city: string;
    lat: number;
    lng: number;
  };
  timeZone: string;
  showSunEvents: boolean;        // sunrise/sunset times
  showDayLength: boolean;
}
```

## Data Storage Entities

### CacheEntry
**Purpose**: Stores API responses for offline functionality
```typescript
interface CacheEntry {
  id: string;                    // Composite key: widgetId_dataType
  widgetId: string;
  dataType: string;              // "stock_prices", "weather_current", etc.
  data: any;                     // JSON blob of API response
  cachedAt: Date;
  expiresAt: Date;
  isStale: boolean;              // True when past expiration
}
```

**Validation Rules**:
- cachedAt must be <= current time
- expiresAt must be >= cachedAt
- data must be valid JSON
- widgetId must reference existing widget

**Relationships**:
- Belongs to Widget via widgetId foreign key

### ApiCallLog
**Purpose**: Tracks API usage for rate limiting and debugging
```typescript
interface ApiCallLog {
  id: string;
  apiEndpoint: string;           // "alphaVantage", "openWeatherMap", etc.
  requestUrl: string;
  statusCode: number;
  responseTime: number;          // milliseconds
  calledAt: Date;
  errorMessage?: string;
}
```

**Validation Rules**:
- statusCode must be valid HTTP status (100-599)
- responseTime must be non-negative
- calledAt must be <= current time

## State Management

### Application State Structure
```typescript
interface AppState {
  widgets: Widget[];
  preferences: UserPreferences;
  ui: {
    selectedWidgetId?: string;
    isDragging: boolean;
    dragPreview?: {
      widgetId: string;
      position: { x: number; y: number };
    };
    isSettingsOpen: boolean;
    activeSettingsTab: string;
  };
  cache: {
    entries: Map<string, CacheEntry>;
    lastCleanup: Date;
  };
}
```

### State Transitions

#### Widget Lifecycle
1. **Created** → Widget added to dashboard with default config
2. **Configuring** → User modifies widget settings
3. **Loading** → Fetching data from API or cache
4. **Active** → Displaying current data
5. **Error** → Failed to load data, showing error state
6. **Hidden** → User toggled visibility off

#### Data Refresh Cycle
1. **Check Cache** → Look for valid cached data
2. **Serve Stale** → If cache expired but available, show with indicator
3. **Fetch Fresh** → Make API call for new data
4. **Update Cache** → Store new data and update UI
5. **Handle Error** → Show error state if API fails

## Database Schema (SQLite)

### Tables
```sql
-- User preferences (singleton)
CREATE TABLE user_preferences (
  id TEXT PRIMARY KEY DEFAULT 'main',
  data TEXT NOT NULL,  -- JSON blob
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Widget configurations
CREATE TABLE widgets (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  position_x INTEGER NOT NULL,
  position_y INTEGER NOT NULL,
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  is_visible BOOLEAN DEFAULT TRUE,
  config TEXT NOT NULL,  -- JSON blob
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- API response cache
CREATE TABLE cache_entries (
  id TEXT PRIMARY KEY,
  widget_id TEXT NOT NULL,
  data_type TEXT NOT NULL,
  data TEXT NOT NULL,  -- JSON blob
  cached_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  FOREIGN KEY (widget_id) REFERENCES widgets(id) ON DELETE CASCADE
);

-- API call logging
CREATE TABLE api_call_logs (
  id TEXT PRIMARY KEY,
  api_endpoint TEXT NOT NULL,
  request_url TEXT NOT NULL,
  status_code INTEGER NOT NULL,
  response_time INTEGER NOT NULL,
  called_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  error_message TEXT
);

-- Indexes for performance
CREATE INDEX idx_cache_expiry ON cache_entries(expires_at);
CREATE INDEX idx_api_logs_endpoint ON api_call_logs(api_endpoint, called_at);
CREATE INDEX idx_widgets_visible ON widgets(is_visible);
```

## Data Flow Patterns

### Widget Data Refresh
1. Component requests data via useWidget(widgetId) hook
2. Hook checks Zustand store for current data
3. If stale/missing, triggers API service call
4. API service checks cache first, serves stale if available
5. Background fetch updates cache and notifies store
6. Store update triggers component re-render

### Offline Handling
1. Network failure detected during API call
2. Service falls back to cached data (even if stale)
3. UI shows offline indicator and last update time
4. Periodic retry attempts in background
5. Auto-refresh when network restored

### Settings Persistence
1. User modifies widget/app settings in UI
2. Settings component updates Zustand store
3. Store change triggers persistence middleware
4. Middleware writes to SQLite database
5. Settings applied immediately to UI components