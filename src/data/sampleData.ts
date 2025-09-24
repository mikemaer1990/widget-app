import { Widget } from '../models/Widget';
import { UserPreferences } from '../models/UserPreferences';
import {
  StockConfig,
  WeatherConfig,
  SportsConfig,
  QuotesConfig,
  DaylightConfig,
} from '../models/WidgetConfig';

// Sample widgets for testing
export const sampleWidgets: Widget[] = [
  {
    id: 'stock-widget-1',
    type: 'stocks',
    position: { x: 20, y: 20 },
    size: { width: 300, height: 200 },
    isVisible: true,
    config: {
      symbols: ['AAPL', 'GOOGL', 'MSFT'],
      displayMode: 'compact',
      showChart: false,
      refreshInterval: 5,
    } as StockConfig,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'weather-widget-1',
    type: 'weather',
    position: { x: 340, y: 20 },
    size: { width: 250, height: 250 },
    isVisible: true,
    config: {
      location: {
        city: 'New York',
        country: 'US',
        lat: 40.7128,
        lon: -74.006,
      },
      units: 'metric',
      showForecast: true,
      forecastDays: 3,
    } as WeatherConfig,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'sports-widget-1',
    type: 'sports',
    position: { x: 610, y: 20 },
    size: { width: 280, height: 300 },
    isVisible: true,
    config: {
      leagues: ['nhl', 'mlb'],
      favoriteTeams: [],
      showScores: true,
      showHighlights: false,
    } as SportsConfig,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'quotes-widget-1',
    type: 'quotes',
    position: { x: 20, y: 240 },
    size: { width: 300, height: 180 },
    isVisible: true,
    config: {
      types: ['motivational', 'funny'],
      changeInterval: 5,
      showAuthor: true,
      categories: ['success', 'wisdom'],
    } as QuotesConfig,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'daylight-widget-1',
    type: 'daylight',
    position: { x: 340, y: 290 },
    size: { width: 250, height: 220 },
    isVisible: true,
    config: {
      location: {
        city: 'New York',
        country: 'US',
        lat: 40.7128,
        lon: -74.006,
      },
      timezone: 'America/New_York',
      showMoonPhase: true,
    } as DaylightConfig,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

// Sample user preferences for testing
export const samplePreferences: UserPreferences = {
  id: 'main',
  dashboardLayout: {
    gridSize: 20,
    showGrid: false,
    darkMode: false,
  },
  systemIntegration: {
    startWithWindows: false,
    minimizeToTray: true,
    showNotifications: true,
  },
  refreshIntervals: {
    stocks: 5,
    sports: 15,
    weather: 30,
    quotes: 60,
  },
  apiKeys: {
    // Add your API keys here for testing
    // alphaVantage: 'YOUR_ALPHA_VANTAGE_KEY',
    // openWeatherMap: 'YOUR_OPENWEATHERMAP_KEY'
  },
  lastWindowState: {
    width: 1200,
    height: 800,
    x: 100,
    y: 100,
    isMaximized: false,
  },
  updatedAt: new Date(),
};

// Helper function to create a new widget
export const createSampleWidget = (
  type: Widget['type'],
  position: { x: number; y: number }
): Widget => {
  const baseWidget = {
    id: `${type}-${Date.now()}`,
    type,
    position,
    size: { width: 250, height: 200 },
    isVisible: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  switch (type) {
    case 'stocks':
      return {
        ...baseWidget,
        config: {
          symbols: ['AAPL'],
          displayMode: 'compact',
          showChart: false,
          refreshInterval: 5,
        } as StockConfig,
      };
    case 'weather':
      return {
        ...baseWidget,
        config: {
          location: {
            city: 'London',
            country: 'UK',
            lat: 51.5074,
            lon: -0.1278,
          },
          units: 'metric',
          showForecast: true,
          forecastDays: 3,
        } as WeatherConfig,
      };
    case 'sports':
      return {
        ...baseWidget,
        config: {
          leagues: ['nhl'],
          favoriteTeams: [],
          showScores: true,
          showHighlights: false,
        } as SportsConfig,
      };
    case 'quotes':
      return {
        ...baseWidget,
        config: {
          types: ['motivational'],
          changeInterval: 10,
          showAuthor: true,
        } as QuotesConfig,
      };
    case 'daylight':
      return {
        ...baseWidget,
        config: {
          location: {
            city: 'London',
            country: 'UK',
            lat: 51.5074,
            lon: -0.1278,
          },
          timezone: 'Europe/London',
          showMoonPhase: true,
        } as DaylightConfig,
      };
    default:
      return baseWidget as Widget;
  }
};
