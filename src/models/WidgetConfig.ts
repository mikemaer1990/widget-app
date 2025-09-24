export interface StockConfig {
  symbols: string[];
  displayMode: 'compact' | 'detailed';
  showChart: boolean;
  refreshInterval: number;
}

export interface WeatherConfig {
  location: {
    city: string;
    country: string;
    lat?: number;
    lon?: number;
  };
  units: 'metric' | 'imperial';
  showForecast: boolean;
  forecastDays: number;
}

export interface SportsConfig {
  leagues: Array<'nhl' | 'mlb' | 'champions-league'>;
  favoriteTeams: string[];
  showScores: boolean;
  showHighlights: boolean;
}

export interface QuotesConfig {
  types: Array<'motivational' | 'funny'>;
  changeInterval: number;
  showAuthor: boolean;
  categories?: string[];
}

export interface DaylightConfig {
  location: {
    city: string;
    country: string;
    lat?: number;
    lon?: number;
  };
  timezone: string;
  showMoonPhase: boolean;
}

export type WidgetConfig =
  | StockConfig
  | WeatherConfig
  | SportsConfig
  | QuotesConfig
  | DaylightConfig;

export interface WidgetConfigMap {
  stocks: StockConfig;
  weather: WeatherConfig;
  sports: SportsConfig;
  quotes: QuotesConfig;
  daylight: DaylightConfig;
}
