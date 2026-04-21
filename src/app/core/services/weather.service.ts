import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable, of, take } from 'rxjs';
import { WeatherDatabaseService } from './database/weather-database';
import { environment } from '../../../environments/environment';
import {
  WeatherCityResult,
  WeatherDashboard,
  WeatherDayData,
  WeatherMetric,
  WeatherSnapshot,
} from '../models/weather.models';

interface OpenMeteoCurrentResponse {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    wind_speed_10m: number;
    relative_humidity_2m: number;
    surface_pressure: number;
    weather_code: number;
    time: string;
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    weather_code: number[];
  };
}

interface OpenMeteoArchiveResponse {
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    temperature_2m_mean: number[];
    precipitation_sum: number[];
  };
}

interface GeocodingResponse {
  results?: Array<{
    id: number;
    name: string;
    country: string;
    admin1?: string;
    latitude: number;
    longitude: number;
    timezone: string;
  }>;
}

@Injectable({
  providedIn: 'root',
})
export class WeatherService {
  private readonly http = inject(HttpClient);
  private readonly config = environment.weather;
  private readonly storageKey = 'mestps-weather-history';
  private readonly db = inject(WeatherDatabaseService); // injection

  getCurrentWeather(): Observable<WeatherSnapshot> {
    const city: WeatherCityResult = {
      id: 0,
      name: this.config.city,
      country: 'Maroc',
      latitude: this.config.latitude,
      longitude: this.config.longitude,
      timezone: this.config.timezone,
    };

    return this.getWeatherDashboard(city).pipe(
      map((dashboard) => ({
        city: dashboard.city.name,
        temperature: dashboard.current.temperature,
        apparentTemperature: dashboard.current.apparentTemperature,
        windSpeed: dashboard.current.windSpeed,
        pressure: dashboard.current.pressure,
        weatherCode: dashboard.current.weatherCode,
        weatherLabel: dashboard.current.weatherLabel,
        minTemperature: dashboard.current.minTemperature,
        maxTemperature: dashboard.current.maxTemperature,
        updatedAt: dashboard.current.updatedAt,
      })),
    );

  }

  searchCities(query: string): Observable<WeatherCityResult[]> {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      return of([]);
    }

    const params = new URLSearchParams({
      name: trimmedQuery,
      count: '6',
      language: 'fr',
      format: 'json',
    });

    return this.http.get<GeocodingResponse>(`${this.config.geocodingUrl}?${params.toString()}`).pipe(
      map((response) =>
        (response.results ?? []).map((item) => ({
          id: item.id,
          name: item.name,
          country: item.country,
          admin1: item.admin1,
          latitude: item.latitude,
          longitude: item.longitude,
          timezone: item.timezone,
        })),
      ),
    );
  }

  getWeatherDashboard(city: WeatherCityResult): Observable<WeatherDashboard> {
    const forecastParams = new URLSearchParams({
      latitude: String(city.latitude),
      longitude: String(city.longitude),
      current: 'temperature_2m,apparent_temperature,wind_speed_10m,relative_humidity_2m,surface_pressure,weather_code',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum',
      timezone: city.timezone,
      forecast_days: '7',
    });

    const endDate = this.toIsoDate(new Date(Date.now() - 24 * 60 * 60 * 1000));
    const startDate = this.toIsoDate(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000));
    const archiveParams = new URLSearchParams({
      latitude: String(city.latitude),
      longitude: String(city.longitude),
      daily: 'temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum',
      timezone: city.timezone,
      start_date: startDate,
      end_date: endDate,
    });

    return forkJoin({
      forecast: this.http.get<OpenMeteoCurrentResponse>(`${this.config.baseUrl}?${forecastParams.toString()}`),
      archive: this.http.get<OpenMeteoArchiveResponse>(`${this.config.archiveUrl}?${archiveParams.toString()}`),
    }).pipe(
      map(({ archive, forecast }) => {
        const forecastDays = forecast.daily.time.map((date, index) =>
          this.toWeatherDay({
            date,
            max: forecast.daily.temperature_2m_max[index],
            min: forecast.daily.temperature_2m_min[index],
            average: (forecast.daily.temperature_2m_max[index] + forecast.daily.temperature_2m_min[index]) / 2,
            precipitation: forecast.daily.precipitation_sum[index],
            weatherCode: forecast.daily.weather_code[index],
            type: 'forecast',
          }),
        );

        const historyDays = archive.daily.time.map((date, index) =>
          this.toWeatherDay({
            date,
            max: archive.daily.temperature_2m_max[index],
            min: archive.daily.temperature_2m_min[index],
            average: archive.daily.temperature_2m_mean[index],
            precipitation: archive.daily.precipitation_sum[index],
            weatherCode: undefined,
            type: 'history',
          }),
        );

        const current: WeatherDashboard['current'] = {
          city: city.name,
          temperature: Math.round(forecast.current.temperature_2m),
          apparentTemperature: Math.round(forecast.current.apparent_temperature),
          windSpeed: Math.round(forecast.current.wind_speed_10m),
          weatherCode: forecast.current.weather_code,
          weatherLabel: this.getWeatherLabel(forecast.current.weather_code),
          minTemperature: forecastDays[0]?.min ?? Math.round(forecast.current.temperature_2m),
          maxTemperature: forecastDays[0]?.max ?? Math.round(forecast.current.temperature_2m),
          updatedAt: forecast.current.time,
          humidity: Math.round(forecast.current.relative_humidity_2m),
          pressure: Math.round(forecast.current.surface_pressure),
        };

        const metrics: WeatherMetric[] = [
          { label: 'Ressenti', value: `${current.apparentTemperature}°` },
          { label: 'Humidite', value: `${current.humidity}%` },
          { label: 'Vent', value: `${current.windSpeed} km/h` },
          { label: 'Pression', value: `${current.pressure} hPa` },
          { label: 'Pluie 24h', value: `${forecastDays[0]?.precipitation ?? 0} mm` },
        ];

        const snapshot: WeatherSnapshot = {
          city: current.city,
          temperature: current.temperature,
          apparentTemperature: current.apparentTemperature,
          pressure: current.pressure,
          windSpeed: current.windSpeed,
          weatherCode: current.weatherCode,
          weatherLabel: current.weatherLabel,
          minTemperature: current.minTemperature,
          maxTemperature: current.maxTemperature,
          updatedAt: current.updatedAt,
        };

        // Sauvegarde dans SQLite (si la base est prête)
        this.db.dbReady$.pipe(take(1)).subscribe(ready => {
          if (ready) {
            this.db.addWeatherRecord({
              cityName: snapshot.city,
              country: city.country,
              temperature: snapshot.temperature,
              apparentTemperature: snapshot.apparentTemperature,
              weatherCode: snapshot.weatherCode,
              weatherLabel: snapshot.weatherLabel,
              humidity: current.humidity,
              pressure: current.pressure,
              windSpeed: snapshot.windSpeed,
              minTemp: snapshot.minTemperature,
              maxTemp: snapshot.maxTemperature,
              timestamp: new Date().toISOString()
            }).subscribe();
          }
        });

        return {
          city,
          current,
          metrics,
          history: historyDays,
          forecast: forecastDays,
        };
      }),
    );
  }

  getRecentCities(): WeatherCityResult[] {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? (JSON.parse(raw) as WeatherCityResult[]) : [];
    } catch {
      return [];
    }
  }

  saveRecentCity(city: WeatherCityResult): void {
    const current = this.getRecentCities().filter((item) => item.id !== city.id);
    const next = [city, ...current].slice(0, 6);
    localStorage.setItem(this.storageKey, JSON.stringify(next));
  }

  private toWeatherDay(input: {
    date: string;
    min: number;
    max: number;
    average: number;
    precipitation: number;
    weatherCode?: number;
    type: 'history' | 'forecast';
  }): WeatherDayData {
    return {
      date: input.date,
      label: new Date(`${input.date}T12:00:00`).toLocaleDateString('fr-FR', {
        weekday: 'short',
        day: '2-digit',
      }),
      min: Math.round(input.min),
      max: Math.round(input.max),
      average: Math.round(input.average),
      precipitation: Number(input.precipitation.toFixed(1)),
      weatherCode: input.weatherCode,
      weatherLabel: input.weatherCode !== undefined ? this.getWeatherLabel(input.weatherCode) : 'Historique',
      type: input.type,
    };
  }

  private toIsoDate(date: Date): string {
    return date.toISOString().slice(0, 10);
  }

  // Commentaire en francais : correspondance simple et robuste des codes meteo Open-Meteo.
  private getWeatherLabel(code: number): string {
    const labels: Record<number, string> = {
      0: 'Ciel degage',
      1: 'Principalement degage',
      2: 'Partiellement nuageux',
      3: 'Couvert',
      45: 'Brouillard',
      48: 'Brouillard givrant',
      51: 'Bruine legere',
      53: 'Bruine moderee',
      55: 'Bruine dense',
      61: 'Pluie legere',
      63: 'Pluie moderee',
      65: 'Pluie forte',
      71: 'Neige legere',
      73: 'Neige moderee',
      75: 'Neige forte',
      80: 'Averses legeres',
      81: 'Averses moderees',
      82: 'Averses fortes',
      95: 'Orage',
    };

    return labels[code] ?? 'Conditions variables';
  }
}
