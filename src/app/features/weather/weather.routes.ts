import { Routes } from '@angular/router';

export const WEATHER_ROUTES: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/weather.page').then((m) => m.WeatherPage),
      },
      {
        path: 'history',
        loadComponent: () => import('./pages/history/history.page').then((m) => m.HistoryPage),
      },
    ]
  },
];
