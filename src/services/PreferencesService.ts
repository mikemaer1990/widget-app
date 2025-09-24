import {
  UserPreferences,
  UpdatePreferencesRequest,
} from '../models/UserPreferences';
import { DatabaseService } from './DatabaseService';

export class PreferencesService {
  private db: DatabaseService;
  private readonly MAIN_PREFERENCES_ID = 'main';

  constructor() {
    this.db = DatabaseService.getInstance();
  }

  public async getPreferences(): Promise<UserPreferences | null> {
    const row = await this.db.get<any>(
      'SELECT * FROM user_preferences WHERE id = ?',
      [this.MAIN_PREFERENCES_ID]
    );

    return row ? this.mapRowToPreferences(row) : null;
  }

  public async updatePreferences(
    request: UpdatePreferencesRequest
  ): Promise<UserPreferences> {
    const existing = await this.getPreferences();
    if (!existing) {
      throw new Error(
        'Preferences not found. Database may not be properly initialized.'
      );
    }

    const updated: UserPreferences = {
      ...existing,
      dashboardLayout: {
        ...existing.dashboardLayout,
        ...request.dashboardLayout,
      },
      systemIntegration: {
        ...existing.systemIntegration,
        ...request.systemIntegration,
      },
      refreshIntervals: {
        ...existing.refreshIntervals,
        ...request.refreshIntervals,
      },
      apiKeys: { ...existing.apiKeys, ...request.apiKeys },
      lastWindowState: {
        ...existing.lastWindowState,
        ...request.lastWindowState,
      },
      updatedAt: new Date(),
    };

    const data = JSON.stringify({
      dashboardLayout: updated.dashboardLayout,
      systemIntegration: updated.systemIntegration,
      refreshIntervals: updated.refreshIntervals,
      apiKeys: updated.apiKeys,
      lastWindowState: updated.lastWindowState,
    });

    await this.db.run(
      'UPDATE user_preferences SET data = ?, updated_at = ? WHERE id = ?',
      [data, updated.updatedAt.toISOString(), this.MAIN_PREFERENCES_ID]
    );

    return updated;
  }

  public async resetPreferences(): Promise<UserPreferences> {
    const defaultPreferences = this.getDefaultPreferences();

    const data = JSON.stringify({
      dashboardLayout: defaultPreferences.dashboardLayout,
      systemIntegration: defaultPreferences.systemIntegration,
      refreshIntervals: defaultPreferences.refreshIntervals,
      apiKeys: defaultPreferences.apiKeys,
      lastWindowState: defaultPreferences.lastWindowState,
    });

    const now = new Date();
    await this.db.run(
      'UPDATE user_preferences SET data = ?, updated_at = ? WHERE id = ?',
      [data, now.toISOString(), this.MAIN_PREFERENCES_ID]
    );

    return {
      ...defaultPreferences,
      updatedAt: now,
    };
  }

  public async updateApiKey(
    service: string,
    apiKey: string
  ): Promise<UserPreferences> {
    return this.updatePreferences({
      apiKeys: { [service]: apiKey },
    });
  }

  public async updateWindowState(
    width: number,
    height: number,
    x: number,
    y: number,
    isMaximized: boolean
  ): Promise<UserPreferences> {
    return this.updatePreferences({
      lastWindowState: { width, height, x, y, isMaximized },
    });
  }

  private mapRowToPreferences(row: any): UserPreferences {
    const data = JSON.parse(row.data);

    return {
      id: row.id,
      dashboardLayout: data.dashboardLayout,
      systemIntegration: data.systemIntegration,
      refreshIntervals: data.refreshIntervals,
      apiKeys: data.apiKeys || {},
      lastWindowState: data.lastWindowState,
      updatedAt: new Date(row.updated_at),
    };
  }

  private getDefaultPreferences(): Omit<UserPreferences, 'id' | 'updatedAt'> {
    return {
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
      apiKeys: {},
      lastWindowState: {
        width: 1200,
        height: 800,
        x: 100,
        y: 100,
        isMaximized: false,
      },
    };
  }
}
