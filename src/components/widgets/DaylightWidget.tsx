import React, { useState, useEffect } from 'react';
import { Widget } from '../../models/Widget';
import { DaylightConfig } from '../../models/WidgetConfig';
import {
  ExtendedDaylightData,
  DaylightApiService,
} from '../../services/api/DaylightApiService';
import { BaseWidget, BaseWidgetProps } from './BaseWidget';

interface DaylightWidgetProps extends Omit<BaseWidgetProps, 'children'> {
  widget: Widget & { config: DaylightConfig };
}

export const DaylightWidget: React.FC<DaylightWidgetProps> = ({
  widget,
  ...baseProps
}) => {
  const [daylightData, setDaylightData] = useState<ExtendedDaylightData | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const config = widget.config;
  const daylightService = new DaylightApiService();

  useEffect(() => {
    if (config.location.lat && config.location.lon) {
      fetchDaylightData();

      // Set up refresh interval (update at midnight and every few hours)
      const interval = setInterval(fetchDaylightData, 4 * 60 * 60 * 1000); // 4 hours
      return () => clearInterval(interval);
    }
  }, [config.location, config.timezone]);

  const fetchDaylightData = async () => {
    if (!config.location.lat || !config.location.lon) {
      setError('Location not configured');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await daylightService.getExtendedDaylightData(
        config.location.lat,
        config.location.lon,
        new Date(),
        config.timezone
      );

      setDaylightData(data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to fetch daylight data'
      );
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date: Date): string => {
    return daylightService.formatTime(date, config.timezone);
  };

  const formatDayLength = (seconds: number): string => {
    return daylightService.formatDayLength(seconds);
  };

  const getCurrentPhase = (): string => {
    if (!daylightData) return 'unknown';
    return daylightService.getCurrentTwilightPhase(daylightData);
  };

  const getPhaseIcon = (phase: string): string => {
    const icons: Record<string, string> = {
      day: '☀️',
      'civil-twilight': '🌅',
      'nautical-twilight': '🌆',
      'astronomical-twilight': '🌃',
      night: '🌙',
      unknown: '❓',
    };
    return icons[phase] || '🌡️';
  };

  const getSeasonIcon = (season: string): string => {
    const icons: Record<string, string> = {
      spring: '🌸',
      summer: '☀️',
      autumn: '🍂',
      winter: '❄️',
    };
    return icons[season] || '🌍';
  };

  const getMoonPhaseIcon = (phaseName: string): string => {
    const icons: Record<string, string> = {
      'New Moon': '🌑',
      'Waxing Crescent': '🌒',
      'First Quarter': '🌓',
      'Waxing Gibbous': '🌔',
      'Full Moon': '🌕',
      'Waning Gibbous': '🌖',
      'Last Quarter': '🌗',
      'Waning Crescent': '🌘',
    };
    return icons[phaseName] || '🌙';
  };

  const renderMainInfo = () => {
    if (!daylightData) return null;

    const currentPhase = getCurrentPhase();
    const isDaytime = daylightService.isDaytime(daylightData);

    return (
      <div className="space-y-3">
        {/* Current Status */}
        <div className="text-center">
          <div className="text-3xl mb-1">{getPhaseIcon(currentPhase)}</div>
          <div className="text-sm font-medium text-gray-900 dark:text-gray-100 capitalize">
            {currentPhase.replace('-', ' ')}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            {isDaytime ? 'Daytime' : 'Nighttime'}
          </div>
        </div>

        {/* Location */}
        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
          📍 {config.location.city}, {config.location.country}
        </div>

        {/* Sun Times */}
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center">
            <div className="text-xs text-gray-500 dark:text-gray-500 mb-1">
              Sunrise
            </div>
            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
              🌅 {formatTime(daylightData.sunrise)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-500 dark:text-gray-500 mb-1">
              Sunset
            </div>
            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
              🌇 {formatTime(daylightData.sunset)}
            </div>
          </div>
        </div>

        {/* Day Length */}
        <div className="text-center">
          <div className="text-xs text-gray-500 dark:text-gray-500 mb-1">
            Day Length
          </div>
          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
            ⏰ {formatDayLength(daylightData.dayLength)}
          </div>
        </div>
      </div>
    );
  };

  const renderSeasonalInfo = () => {
    if (!daylightData?.seasonalInfo) return null;

    const { season, daysUntilSolstice, daysUntilEquinox } =
      daylightData.seasonalInfo;

    return (
      <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Seasonal Info
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-600 dark:text-gray-400">
              Current Season
            </span>
            <span className="flex items-center text-gray-900 dark:text-gray-100">
              {getSeasonIcon(season)}{' '}
              <span className="ml-1 capitalize">{season}</span>
            </span>
          </div>
          {daysUntilSolstice > 0 && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-600 dark:text-gray-400">
                Next Solstice
              </span>
              <span className="text-gray-900 dark:text-gray-100">
                {daysUntilSolstice} days
              </span>
            </div>
          )}
          {daysUntilEquinox > 0 && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-600 dark:text-gray-400">
                Next Equinox
              </span>
              <span className="text-gray-900 dark:text-gray-100">
                {daysUntilEquinox} days
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderMoonPhase = () => {
    if (!config.showMoonPhase || !daylightData?.moonPhase) return null;

    const { phaseName, illumination } = daylightData.moonPhase;

    return (
      <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Moon Phase
        </div>
        <div className="text-center">
          <div className="text-2xl mb-1">{getMoonPhaseIcon(phaseName)}</div>
          <div className="text-xs text-gray-900 dark:text-gray-100 font-medium">
            {phaseName}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            {illumination}% illuminated
          </div>
        </div>
      </div>
    );
  };

  const renderTwilightTimes = () => {
    if (!daylightData) return null;

    return (
      <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Twilight Times
        </div>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Civil</span>
            <span className="text-gray-900 dark:text-gray-100">
              {formatTime(daylightData.civilTwilightBegin)} -{' '}
              {formatTime(daylightData.civilTwilightEnd)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Nautical</span>
            <span className="text-gray-900 dark:text-gray-100">
              {formatTime(daylightData.nauticalTwilightBegin)} -{' '}
              {formatTime(daylightData.nauticalTwilightEnd)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">
              Astronomical
            </span>
            <span className="text-gray-900 dark:text-gray-100">
              {formatTime(daylightData.astronomicalTwilightBegin)} -{' '}
              {formatTime(daylightData.astronomicalTwilightEnd)}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (!config.location.lat || !config.location.lon) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">📍</div>
          <div className="text-sm">Location not configured</div>
        </div>
      );
    }

    if (loading && !daylightData) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">🌅</div>
          <div className="text-sm">Loading daylight data...</div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center text-red-500 dark:text-red-400">
          <div className="text-2xl mb-2">⚠️</div>
          <div className="text-sm">{error}</div>
          <button
            onClick={fetchDaylightData}
            className="mt-2 px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
          >
            Retry
          </button>
        </div>
      );
    }

    if (!daylightData) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">🌅</div>
          <div className="text-sm">No data available</div>
        </div>
      );
    }

    return (
      <div>
        {renderMainInfo()}
        {renderSeasonalInfo()}
        {renderMoonPhase()}
        {renderTwilightTimes()}
      </div>
    );
  };

  return (
    <BaseWidget {...baseProps} widget={widget}>
      <div className="h-full flex flex-col">
        <div className="flex-1 overflow-y-auto">{renderContent()}</div>

        {lastUpdated && (
          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>Updated: {lastUpdated.toLocaleTimeString()}</span>
              {loading && (
                <div className="flex items-center">
                  <div className="w-3 h-3 border border-gray-300 border-t-blue-500 rounded-full animate-spin mr-1" />
                  Updating...
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </BaseWidget>
  );
};

export default DaylightWidget;
