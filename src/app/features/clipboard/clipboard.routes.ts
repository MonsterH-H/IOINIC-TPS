import { Routes } from '@angular/router';

export const CLIPBOARD_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/clipboard.page').then((m) => m.ClipboardPage),
  },
];
