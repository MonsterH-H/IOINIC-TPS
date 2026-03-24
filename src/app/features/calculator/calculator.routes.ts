import { Routes } from '@angular/router';

export const CALCULATOR_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/calculator.page').then(m => m.CalculatorPage)
  }
];
