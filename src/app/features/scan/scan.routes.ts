import { Routes } from '@angular/router';

export const SCAN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/scan.page').then((m) => m.ScanPage),
  },
];
