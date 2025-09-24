import {
  CacheEntry,
  CreateCacheEntryRequest,
  CacheQueryOptions,
} from '../models/CacheEntry';
import { DatabaseService } from './DatabaseService';
import { v4 as uuidv4 } from 'uuid';

export class CacheService {
  private db: DatabaseService;

  constructor() {
    this.db = DatabaseService.getInstance();
  }

  public async set(request: CreateCacheEntryRequest): Promise<CacheEntry> {
    const id = uuidv4();
    const now = new Date();
    const ttlMinutes = request.ttlMinutes || 60; // Default 1 hour TTL
    const expiresAt = new Date(now.getTime() + ttlMinutes * 60 * 1000);

    await this.db.run(
      `INSERT INTO cache_entries (id, widget_id, data_type, data, cached_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        id,
        request.widgetId,
        request.dataType,
        JSON.stringify(request.data),
        now.toISOString(),
        expiresAt.toISOString(),
      ]
    );

    return {
      id,
      widgetId: request.widgetId,
      dataType: request.dataType,
      data: request.data,
      cachedAt: now,
      expiresAt,
    };
  }

  public async get(
    widgetId: string,
    dataType: string
  ): Promise<CacheEntry | null> {
    const row = await this.db.get<any>(
      `SELECT * FROM cache_entries
       WHERE widget_id = ? AND data_type = ? AND expires_at > datetime('now')
       ORDER BY cached_at DESC
       LIMIT 1`,
      [widgetId, dataType]
    );

    return row ? this.mapRowToCacheEntry(row) : null;
  }

  public async getExpired(
    widgetId: string,
    dataType: string
  ): Promise<CacheEntry | null> {
    const row = await this.db.get<any>(
      `SELECT * FROM cache_entries
       WHERE widget_id = ? AND data_type = ?
       ORDER BY cached_at DESC
       LIMIT 1`,
      [widgetId, dataType]
    );

    return row ? this.mapRowToCacheEntry(row) : null;
  }

  public async getAll(options: CacheQueryOptions = {}): Promise<CacheEntry[]> {
    let sql = 'SELECT * FROM cache_entries WHERE 1=1';
    const params: any[] = [];

    if (options.widgetId) {
      sql += ' AND widget_id = ?';
      params.push(options.widgetId);
    }

    if (options.dataType) {
      sql += ' AND data_type = ?';
      params.push(options.dataType);
    }

    if (!options.includeExpired) {
      sql += " AND expires_at > datetime('now')";
    }

    sql += ' ORDER BY cached_at DESC';

    const rows = await this.db.all<any>(sql, params);
    return rows.map(this.mapRowToCacheEntry);
  }

  public async update(
    widgetId: string,
    dataType: string,
    data: Record<string, any>,
    ttlMinutes?: number
  ): Promise<CacheEntry | null> {
    // Remove existing cache entry
    await this.delete(widgetId, dataType);

    // Create new cache entry
    return this.set({
      widgetId,
      dataType,
      data,
      ttlMinutes,
    });
  }

  public async delete(widgetId: string, dataType: string): Promise<boolean> {
    await this.db.run(
      'DELETE FROM cache_entries WHERE widget_id = ? AND data_type = ?',
      [widgetId, dataType]
    );

    return true; // SQLite run doesn't return affected rows count easily
  }

  public async deleteByWidgetId(widgetId: string): Promise<boolean> {
    await this.db.run('DELETE FROM cache_entries WHERE widget_id = ?', [
      widgetId,
    ]);

    return true;
  }

  public async deleteExpired(): Promise<number> {
    const expiredEntries = await this.db.all<any>(
      "SELECT id FROM cache_entries WHERE expires_at <= datetime('now')"
    );

    if (expiredEntries.length > 0) {
      await this.db.run(
        "DELETE FROM cache_entries WHERE expires_at <= datetime('now')"
      );
    }

    return expiredEntries.length;
  }

  public async clear(): Promise<boolean> {
    await this.db.run('DELETE FROM cache_entries');
    return true;
  }

  public async getStats(): Promise<{
    totalEntries: number;
    expiredEntries: number;
    validEntries: number;
    totalSizeKB: number;
    oldestEntry?: Date;
    newestEntry?: Date;
  }> {
    const stats = await this.db.get<any>(
      `SELECT
         COUNT(*) as total_entries,
         COUNT(CASE WHEN expires_at <= datetime('now') THEN 1 END) as expired_entries,
         COUNT(CASE WHEN expires_at > datetime('now') THEN 1 END) as valid_entries,
         MIN(cached_at) as oldest_entry,
         MAX(cached_at) as newest_entry
       FROM cache_entries`
    );

    // Calculate approximate size (rough estimate)
    const allEntries = await this.db.all<any>('SELECT data FROM cache_entries');
    const totalSizeBytes = allEntries.reduce((acc, entry) => {
      return acc + (entry.data ? entry.data.length : 0);
    }, 0);

    return {
      totalEntries: stats.total_entries || 0,
      expiredEntries: stats.expired_entries || 0,
      validEntries: stats.valid_entries || 0,
      totalSizeKB: Math.round(totalSizeBytes / 1024),
      oldestEntry: stats.oldest_entry
        ? new Date(stats.oldest_entry)
        : undefined,
      newestEntry: stats.newest_entry
        ? new Date(stats.newest_entry)
        : undefined,
    };
  }

  public async isExpired(widgetId: string, dataType: string): Promise<boolean> {
    const entry = await this.db.get<any>(
      `SELECT expires_at FROM cache_entries
       WHERE widget_id = ? AND data_type = ?
       ORDER BY cached_at DESC
       LIMIT 1`,
      [widgetId, dataType]
    );

    if (!entry) {
      return true; // No cache entry means it's "expired"
    }

    const expiresAt = new Date(entry.expires_at);
    return expiresAt <= new Date();
  }

  public async getCacheHitRate(): Promise<number> {
    // This would require tracking cache hits/misses in a separate table
    // For now, return a placeholder
    return 0.85; // 85% hit rate placeholder
  }

  public async prefetch(
    widgetId: string,
    dataType: string,
    data: Record<string, any>,
    ttlMinutes?: number
  ): Promise<CacheEntry> {
    // Prefetch is essentially the same as set, but with longer TTL by default
    return this.set({
      widgetId,
      dataType,
      data,
      ttlMinutes: ttlMinutes || 120, // 2 hours default for prefetch
    });
  }

  public async getOrSet<T>(
    widgetId: string,
    dataType: string,
    fetcher: () => Promise<T>,
    ttlMinutes?: number
  ): Promise<T> {
    // Try to get from cache first
    const cached = await this.get(widgetId, dataType);
    if (cached) {
      return cached.data as T;
    }

    // Not in cache or expired, fetch new data
    const freshData = await fetcher();

    // Store in cache
    await this.set({
      widgetId,
      dataType,
      data: freshData as Record<string, any>,
      ttlMinutes,
    });

    return freshData;
  }

  private mapRowToCacheEntry(row: any): CacheEntry {
    return {
      id: row.id,
      widgetId: row.widget_id,
      dataType: row.data_type,
      data: JSON.parse(row.data),
      cachedAt: new Date(row.cached_at),
      expiresAt: new Date(row.expires_at),
    };
  }
}
