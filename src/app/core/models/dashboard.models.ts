export type TpStatus = 'disponible' | 'en-cours' | 'a-venir';

export interface TpItem {
  id: string;
  title: string;
  module: string;
  description: string;
  route?: string;
  status: TpStatus;
  progress: number;
  dueLabel: string;
  duration: string;
  tags: string[];
  accent: string;
}

export interface DashboardMetric {
  label: string;
  value: string;
  detail: string;
  icon: string;
}

export interface ModuleSummary {
  name: string;
  count: number;
  icon: string;
  accent: string;
}

export interface WeatherSnapshot {
  city: string;
  temperature: number;
  apparentTemperature: number;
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
