import { Routes } from '@angular/router';

export const WEATHER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/weather.page').then((m) => m.WeatherPage),
  },
];
