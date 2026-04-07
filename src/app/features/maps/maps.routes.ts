import { Routes } from '@angular/router';

export const MAPS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/maps.page').then((m) => m.MapsPage),
  },
];
