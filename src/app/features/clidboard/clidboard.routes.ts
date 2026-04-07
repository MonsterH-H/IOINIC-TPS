import { Routes } from '@angular/router';

export const CLIDBOARD_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/clidboard.page').then((m) => m.ClidboardPage),
  },
];
