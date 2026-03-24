import { Routes } from '@angular/router';

export const CONVERTER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/converter.page').then(m => m.ConverterPage)
  }
];
