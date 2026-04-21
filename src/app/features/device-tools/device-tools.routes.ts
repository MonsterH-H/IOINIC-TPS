import { Routes } from '@angular/router';

export const DEVICE_TOOLS_ROUTES: Routes = [
  {
    path: 'device-tools',
    loadComponent: () => import('./pages/device-tools.page').then(m => m.DeviceToolsPage)
  }
];
