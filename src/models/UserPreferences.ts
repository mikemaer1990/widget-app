export interface DashboardLayout {
  gridSize: number;
  showGrid: boolean;
  darkMode: boolean;
}

export interface SystemIntegration {
  startWithWindows: boolean;
  minimizeToTray: boolean;
  showNotifications: boolean;
}

export interface RefreshIntervals {
  stocks: number;
  sports: number;
  weather: number;
  quotes: number;
}

export interface ApiKeys {
  alphaVantage?: string;
  openWeatherMap?: string;
  espn?: string;
  quotes?: string;
}

export interface WindowState {
  width: number;
  height: number;
  x: number;
  y: number;
  isMaximized: boolean;
}

export interface UserPreferences {
  id: string;
  dashboardLayout: DashboardLayout;
  systemIntegration: SystemIntegration;
  refreshIntervals: RefreshIntervals;
  apiKeys: ApiKeys;
  lastWindowState: WindowState;
  updatedAt: Date;
}

export interface UpdatePreferencesRequest {
  dashboardLayout?: Partial<DashboardLayout>;
  systemIntegration?: Partial<SystemIntegration>;
  refreshIntervals?: Partial<RefreshIntervals>;
  apiKeys?: Partial<ApiKeys>;
  lastWindowState?: Partial<WindowState>;
}
