import { Routes } from '@angular/router';

export const DEVICE_TOOLS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/device-tools.page').then(m => m.DeviceToolsPage)
  }
];
