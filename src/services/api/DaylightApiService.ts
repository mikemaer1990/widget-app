export interface DaylightData {
  sunrise: Date;
  sunset: Date;
  solarNoon: Date;
  dayLength: number; // in seconds
  civilTwilightBegin: Date;
  civilTwilightEnd: Date;
  nauticalTwilightBegin: Date;
  nauticalTwilightEnd: Date;
  astronomicalTwilightBegin: Date;
  astronomicalTwilightEnd: Date;
  location: {
    lat: number;
    lon: number;
    timezone?: string;
  };
  date: Date;
}

export interface MoonPhase {
  phase: number; // 0-1, where 0 and 1 are new moon, 0.5 is full moon
  phaseName: string;
  illumination: number; // percentage
  moonrise?: Date;
  moonset?: Date;
}

export interface ExtendedDaylightData extends DaylightData {
  moonPhase?: MoonPhase;
  seasonalInfo: {
    season: 'spring' | 'summer' | 'autumn' | 'winter';
    daysUntilSolstice: number;
    daysUntilEquinox: number;
  };
}

export class DaylightApiService {
  private sunriseApiUrl = 'https://api.sunrise-sunset.org/json';

  public async getDaylightData(
    lat: number,
    lon: number,
    date?: Date
  ): Promise<DaylightData | null> {
    try {
      const targetDate = date || new Date();
      const dateStr = targetDate.toISOString().split('T')[0];

      const url = `${this.sunriseApiUrl}?lat=${lat}&lng=${lon}&date=${dateStr}&formatted=0`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.status !== 'OK') {
        throw new Error(data.status || 'Sunrise API error');
      }

      const results = data.results;

      return {
        sunrise: new Date(results.sunrise),
        sunset: new Date(results.sunset),
        solarNoon: new Date(results.solar_noon),
        dayLength: this.parseTimeToSeconds(results.day_length),
        civilTwilightBegin: new Date(results.civil_twilight_begin),
        civilTwilightEnd: new Date(results.civil_twilight_end),
        nauticalTwilightBegin: new Date(results.nautical_twilight_begin),
        nauticalTwilightEnd: new Date(results.nautical_twilight_end),
        astronomicalTwilightBegin: new Date(
          results.astronomical_twilight_begin
        ),
        astronomicalTwilightEnd: new Date(results.astronomical_twilight_end),
        location: { lat, lon },
        date: targetDate,
      };
    } catch (error) {
      console.error('Error fetching daylight data:', error);
      return null;
    }
  }

  public async getExtendedDaylightData(
    lat: number,
    lon: number,
    date?: Date,
    timezone?: string
  ): Promise<ExtendedDaylightData | null> {
    const daylightData = await this.getDaylightData(lat, lon, date);
    if (!daylightData) {
      return null;
    }

    const targetDate = date || new Date();
    const moonPhase = this.calculateMoonPhase(targetDate);
    const seasonalInfo = this.calculateSeasonalInfo(targetDate, lat);

    return {
      ...daylightData,
      location: { ...daylightData.location, timezone },
      moonPhase,
      seasonalInfo,
    };
  }

  public async getWeeklyDaylightData(
    lat: number,
    lon: number,
    startDate?: Date
  ): Promise<DaylightData[]> {
    const start = startDate || new Date();
    const promises: Promise<DaylightData | null>[] = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      promises.push(this.getDaylightData(lat, lon, date));
    }

    const results = await Promise.allSettled(promises);

    return results
      .filter(
        (result): result is PromiseFulfilledResult<DaylightData> =>
          result.status === 'fulfilled' && result.value !== null
      )
      .map(result => result.value);
  }

  public formatDayLength(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  }

  public formatTime(date: Date, timezone?: string): string {
    const options: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    };

    if (timezone) {
      options.timeZone = timezone;
    }

    return date.toLocaleTimeString('en-US', options);
  }

  public calculateTimeUntilSunrise(daylightData: DaylightData): number {
    const now = new Date();
    const sunrise = daylightData.sunrise;

    // If sunrise is today and hasn't happened yet
    if (sunrise > now && this.isSameDay(sunrise, now)) {
      return sunrise.getTime() - now.getTime();
    }

    // If sunrise already happened today, calculate time until tomorrow's sunrise
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.getDaylightData(
      daylightData.location.lat,
      daylightData.location.lon,
      tomorrow
    ).then(tomorrowData => {
      if (tomorrowData) {
        return tomorrowData.sunrise.getTime() - now.getTime();
      }
      return 0;
    }) as any; // Type assertion for now
  }

  public calculateTimeUntilSunset(daylightData: DaylightData): number {
    const now = new Date();
    const sunset = daylightData.sunset;

    if (sunset > now && this.isSameDay(sunset, now)) {
      return sunset.getTime() - now.getTime();
    }

    return 0; // Sunset has already occurred today
  }

  public isDaytime(daylightData: DaylightData): boolean {
    const now = new Date();
    return now >= daylightData.sunrise && now <= daylightData.sunset;
  }

  public getCurrentTwilightPhase(daylightData: DaylightData): string {
    const now = new Date();

    if (this.isDaytime(daylightData)) {
      return 'day';
    }

    if (
      now < daylightData.civilTwilightBegin ||
      now > daylightData.civilTwilightEnd
    ) {
      return 'night';
    }

    if (
      now < daylightData.nauticalTwilightBegin ||
      now > daylightData.nauticalTwilightEnd
    ) {
      return 'civil-twilight';
    }

    if (
      now < daylightData.astronomicalTwilightBegin ||
      now > daylightData.astronomicalTwilightEnd
    ) {
      return 'nautical-twilight';
    }

    return 'astronomical-twilight';
  }

  private parseTimeToSeconds(timeString: string): number {
    const match = timeString.match(/(\d+):(\d+):(\d+)/);
    if (!match) return 0;

    const hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const seconds = parseInt(match[3], 10);

    return hours * 3600 + minutes * 60 + seconds;
  }

  private calculateMoonPhase(date: Date): MoonPhase {
    // Simplified moon phase calculation

    // Calculate days since a known new moon (January 6, 2000)
    const knownNewMoon = new Date(2000, 0, 6);
    const daysSince =
      (date.getTime() - knownNewMoon.getTime()) / (1000 * 60 * 60 * 24);

    // Moon cycle is approximately 29.53 days
    const moonCycle = 29.53;
    const phase = (daysSince % moonCycle) / moonCycle;

    let phaseName: string;
    if (phase < 0.03 || phase > 0.97) phaseName = 'New Moon';
    else if (phase < 0.22) phaseName = 'Waxing Crescent';
    else if (phase < 0.28) phaseName = 'First Quarter';
    else if (phase < 0.47) phaseName = 'Waxing Gibbous';
    else if (phase < 0.53) phaseName = 'Full Moon';
    else if (phase < 0.72) phaseName = 'Waning Gibbous';
    else if (phase < 0.78) phaseName = 'Last Quarter';
    else phaseName = 'Waning Crescent';

    const illumination = phase < 0.5 ? phase * 2 : (1 - phase) * 2;

    return {
      phase,
      phaseName,
      illumination: Math.round(illumination * 100),
    };
  }

  private calculateSeasonalInfo(
    date: Date,
    lat: number
  ): ExtendedDaylightData['seasonalInfo'] {
    const year = date.getFullYear();
    const month = date.getMonth();

    // Calculate season based on hemisphere and date
    const isNorthern = lat >= 0;
    let season: 'spring' | 'summer' | 'autumn' | 'winter';
    const day = date.getDate();

    if (isNorthern) {
      if (month < 2 || (month === 11 && day >= 21)) season = 'winter';
      else if (month < 5 || (month === 2 && day >= 20)) season = 'spring';
      else if (month < 8 || (month === 5 && day >= 21)) season = 'summer';
      else season = 'autumn';
    } else {
      // Southern hemisphere seasons are opposite
      if (month < 2 || (month === 11 && day >= 21)) season = 'summer';
      else if (month < 5 || (month === 2 && day >= 20)) season = 'autumn';
      else if (month < 8 || (month === 5 && day >= 21)) season = 'winter';
      else season = 'spring';
    }

    // Calculate days until next solstice/equinox (simplified)
    const springEquinox = new Date(year, 2, 20);
    const summerSolstice = new Date(year, 5, 21);
    const autumnEquinox = new Date(year, 8, 22);
    const winterSolstice = new Date(year, 11, 21);

    const events = [
      springEquinox,
      summerSolstice,
      autumnEquinox,
      winterSolstice,
    ];
    const nextEvents = events.filter(event => event > date);

    let daysUntilSolstice = 0;
    let daysUntilEquinox = 0;

    if (nextEvents.length > 0) {
      const nextEvent = nextEvents[0];
      const daysDiff = Math.ceil(
        (nextEvent.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (nextEvent === summerSolstice || nextEvent === winterSolstice) {
        daysUntilSolstice = daysDiff;
      } else {
        daysUntilEquinox = daysDiff;
      }
    }

    return {
      season,
      daysUntilSolstice,
      daysUntilEquinox,
    };
  }

  private isSameDay(date1: Date, date2: Date): boolean {
    return date1.toDateString() === date2.toDateString();
  }
}
