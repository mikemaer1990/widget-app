import React, { useState, useEffect } from 'react';
import { Widget } from '../../models/Widget';
import { WeatherConfig } from '../../models/WidgetConfig';
import {
  CurrentWeather,
  WeatherForecast,
  WeatherApiService,
} from '../../services/api/WeatherApiService';
import { BaseWidget, BaseWidgetProps } from './BaseWidget';

interface WeatherWidgetProps extends Omit<BaseWidgetProps, 'children'> {
  widget: Widget & { config: WeatherConfig };
  apiKey?: string;
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({
  widget,
  apiKey,
  ...baseProps
}) => {
  const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(
    null
  );
  const [forecast, setForecast] = useState<WeatherForecast[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const config = widget.config;
  const weatherService = apiKey ? new WeatherApiService(apiKey) : null;

  useEffect(() => {
    if (weatherService && config.location.lat && config.location.lon) {
      fetchWeatherData();

      // Set up refresh interval (30 minutes default)
      const interval = setInterval(fetchWeatherData, 30 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [config.location, config.units, apiKey]);

  const fetchWeatherData = async () => {
    if (!weatherService || !config.location.lat || !config.location.lon) {
      setError('Location not configured');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [current, forecastData] = await Promise.all([
        weatherService.getCurrentWeather(
          config.location.lat,
          config.location.lon,
          config.units
        ),
        config.showForecast
          ? weatherService.getWeatherForecast(
              config.location.lat,
              config.location.lon,
              config.forecastDays,
              config.units
            )
          : Promise.resolve([]),
      ]);

      setCurrentWeather(current);
      setForecast(forecastData);
      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to fetch weather data'
      );
    } finally {
      setLoading(false);
    }
  };

  const getTemperatureUnit = (): string => {
    return config.units === 'imperial' ? '°F' : '°C';
  };

  const getWindSpeedUnit = (): string => {
    return config.units === 'imperial' ? 'mph' : 'm/s';
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getWeatherIcon = (iconCode: string): string => {
    const iconMap: Record<string, string> = {
      '01d': '☀️',
      '01n': '🌙',
      '02d': '⛅',
      '02n': '⛅',
      '03d': '☁️',
      '03n': '☁️',
      '04d': '☁️',
      '04n': '☁️',
      '09d': '🌧️',
      '09n': '🌧️',
      '10d': '🌦️',
      '10n': '🌦️',
      '11d': '⛈️',
      '11n': '⛈️',
      '13d': '❄️',
      '13n': '❄️',
      '50d': '🌫️',
      '50n': '🌫️',
    };
    return iconMap[iconCode] || '🌡️';
  };

  const renderCurrentWeather = () => {
    if (!currentWeather) return null;

    return (
      <div className="space-y-3">
        {/* Main weather info */}
        <div className="text-center">
          <div className="text-3xl mb-1">
            {getWeatherIcon(currentWeather.conditions.icon)}
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {currentWeather.temperature}
            {getTemperatureUnit()}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 capitalize">
            {currentWeather.conditions.description}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-500">
            Feels like {currentWeather.feelsLike}
            {getTemperatureUnit()}
          </div>
        </div>

        {/* Location */}
        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
          📍 {currentWeather.location.name}, {currentWeather.location.country}
        </div>

        {/* Additional details */}
        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-400">
          <div>💧 {currentWeather.humidity}%</div>
          <div>
            🌪️ {currentWeather.windSpeed.toFixed(1)} {getWindSpeedUnit()}
          </div>
          <div>🌅 {formatTime(currentWeather.sunrise)}</div>
          <div>🌇 {formatTime(currentWeather.sunset)}</div>
        </div>
      </div>
    );
  };

  const renderForecast = () => {
    if (!config.showForecast || forecast.length === 0) return null;

    return (
      <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Forecast
        </div>
        <div className="space-y-2">
          {forecast.slice(0, 3).map((day, index) => (
            <div
              key={index}
              className="flex items-center justify-between text-xs"
            >
              <div className="flex items-center">
                <span className="mr-2">
                  {getWeatherIcon(day.conditions.icon)}
                </span>
                <span className="text-gray-600 dark:text-gray-400">
                  {index === 0
                    ? 'Today'
                    : day.date.toLocaleDateString([], { weekday: 'short' })}
                </span>
              </div>
              <div className="flex items-center text-gray-900 dark:text-gray-100">
                <span className="font-medium">{day.tempHigh}°</span>
                <span className="mx-1 text-gray-500">/</span>
                <span className="text-gray-600 dark:text-gray-400">
                  {day.tempLow}°
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (!apiKey) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">🌤️</div>
          <div className="text-sm">API key required</div>
        </div>
      );
    }

    if (!config.location.lat || !config.location.lon) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">📍</div>
          <div className="text-sm">Location not configured</div>
        </div>
      );
    }

    if (loading && !currentWeather) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">🌤️</div>
          <div className="text-sm">Loading weather data...</div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center text-red-500 dark:text-red-400">
          <div className="text-2xl mb-2">⚠️</div>
          <div className="text-sm">{error}</div>
          <button
            onClick={fetchWeatherData}
            className="mt-2 px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
          >
            Retry
          </button>
        </div>
      );
    }

    if (!currentWeather) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">🌤️</div>
          <div className="text-sm">No data available</div>
        </div>
      );
    }

    return (
      <div>
        {renderCurrentWeather()}
        {renderForecast()}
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

export default WeatherWidget;
