export interface WeatherHistory {
  id?: number;
  cityName: string;
  country: string;
  temperature: number;
  apparentTemperature: number;
  weatherCode: number;
  weatherLabel: string;
  humidity: number;
  pressure: number;
  windSpeed: number;
  minTemp: number;
  maxTemp: number;
  timestamp: string;  // ISO string
}

export interface WeatherSnapshot {
  city: string;
  temperature: number;
  apparentTemperature: number;
  pressure: number;
  windSpeed: number;
  weatherCode: number;
  weatherLabel: string;
  minTemperature: number;
  maxTemperature: number;
  updatedAt: string;
}

export interface WeatherCityResult {
  id: number;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface WeatherDayData {
  date: string;
  label: string;
  min: number;
  max: number;
  average: number;
  precipitation: number;
  weatherCode?: number;
  weatherLabel: string;
  type: 'history' | 'forecast';
}

export interface WeatherMetric {
  label: string;
  value: string;
}

export interface WeatherDashboard {
  city: WeatherCityResult;
  current: WeatherSnapshot & {
    humidity: number;
  };
  metrics: WeatherMetric[];
  history: WeatherDayData[];
  forecast: WeatherDayData[];
}
