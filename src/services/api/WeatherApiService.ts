export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface CurrentWeather {
  location: {
    name: string;
    country: string;
    lat: number;
    lon: number;
  };
  temperature: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  visibility: number;
  windSpeed: number;
  windDirection: number;
  conditions: WeatherCondition;
  sunrise: Date;
  sunset: Date;
  lastUpdated: Date;
}

export interface WeatherForecast {
  date: Date;
  tempHigh: number;
  tempLow: number;
  conditions: WeatherCondition;
  humidity: number;
  windSpeed: number;
  precipitation: number;
}

export interface LocationSearchResult {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
}

export class WeatherApiService {
  private baseUrl = 'https://api.openweathermap.org/data/2.5';
  private geoUrl = 'https://api.openweathermap.org/geo/1.0';
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  public async getCurrentWeather(
    lat: number,
    lon: number,
    units: 'metric' | 'imperial' = 'metric'
  ): Promise<CurrentWeather | null> {
    try {
      const url = `${this.baseUrl}/weather?lat=${lat}&lon=${lon}&units=${units}&appid=${this.apiKey}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.cod !== 200) {
        throw new Error(data.message || 'Weather API error');
      }

      return {
        location: {
          name: data.name,
          country: data.sys.country,
          lat: data.coord.lat,
          lon: data.coord.lon,
        },
        temperature: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        pressure: data.main.pressure,
        visibility: data.visibility / 1000, // Convert to km
        windSpeed: data.wind.speed,
        windDirection: data.wind.deg || 0,
        conditions: {
          id: data.weather[0].id,
          main: data.weather[0].main,
          description: data.weather[0].description,
          icon: data.weather[0].icon,
        },
        sunrise: new Date(data.sys.sunrise * 1000),
        sunset: new Date(data.sys.sunset * 1000),
        lastUpdated: new Date(),
      };
    } catch (error) {
      console.error('Error fetching current weather:', error);
      return null;
    }
  }

  public async getWeatherForecast(
    lat: number,
    lon: number,
    days: number = 5,
    units: 'metric' | 'imperial' = 'metric'
  ): Promise<WeatherForecast[]> {
    try {
      const url = `${this.baseUrl}/forecast?lat=${lat}&lon=${lon}&units=${units}&appid=${this.apiKey}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.cod !== '200') {
        throw new Error(data.message || 'Weather forecast API error');
      }

      // Group forecasts by date and get daily highs/lows
      const dailyForecasts = new Map<string, any>();

      data.list.forEach((item: any) => {
        const date = new Date(item.dt * 1000);
        const dateKey = date.toDateString();

        if (!dailyForecasts.has(dateKey)) {
          dailyForecasts.set(dateKey, {
            date,
            temps: [],
            conditions: item.weather[0],
            humidity: item.main.humidity,
            windSpeed: item.wind.speed,
            precipitation: item.rain?.['3h'] || item.snow?.['3h'] || 0,
          });
        }

        dailyForecasts.get(dateKey).temps.push(item.main.temp);
      });

      return Array.from(dailyForecasts.values())
        .slice(0, days)
        .map(forecast => ({
          date: forecast.date,
          tempHigh: Math.round(Math.max(...forecast.temps)),
          tempLow: Math.round(Math.min(...forecast.temps)),
          conditions: {
            id: forecast.conditions.id,
            main: forecast.conditions.main,
            description: forecast.conditions.description,
            icon: forecast.conditions.icon,
          },
          humidity: forecast.humidity,
          windSpeed: forecast.windSpeed,
          precipitation: forecast.precipitation,
        }));
    } catch (error) {
      console.error('Error fetching weather forecast:', error);
      return [];
    }
  }

  public async searchLocations(
    query: string,
    limit: number = 5
  ): Promise<LocationSearchResult[]> {
    try {
      const url = `${this.geoUrl}/direct?q=${encodeURIComponent(query)}&limit=${limit}&appid=${this.apiKey}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return data.map((location: any) => ({
        name: location.name,
        country: location.country,
        state: location.state,
        lat: location.lat,
        lon: location.lon,
      }));
    } catch (error) {
      console.error('Error searching locations:', error);
      return [];
    }
  }

  public async getLocationByCoords(
    lat: number,
    lon: number
  ): Promise<LocationSearchResult | null> {
    try {
      const url = `${this.geoUrl}/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${this.apiKey}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.length === 0) {
        return null;
      }

      const location = data[0];
      return {
        name: location.name,
        country: location.country,
        state: location.state,
        lat: location.lat,
        lon: location.lon,
      };
    } catch (error) {
      console.error('Error getting location by coordinates:', error);
      return null;
    }
  }

  public getWeatherIconUrl(iconCode: string, size: '2x' | '4x' = '2x'): string {
    return `https://openweathermap.org/img/wn/${iconCode}@${size}.png`;
  }

  public validateApiKey(): boolean {
    return this.apiKey && this.apiKey.length > 0;
  }

  public updateApiKey(newApiKey: string): void {
    this.apiKey = newApiKey;
  }
}
