export interface CacheEntry {
  id: string;
  widgetId: string;
  dataType: string;
  data: Record<string, any>;
  cachedAt: Date;
  expiresAt: Date;
}

export interface CreateCacheEntryRequest {
  widgetId: string;
  dataType: string;
  data: Record<string, any>;
  ttlMinutes?: number;
}

export interface CacheQueryOptions {
  widgetId?: string;
  dataType?: string;
  includeExpired?: boolean;
}
