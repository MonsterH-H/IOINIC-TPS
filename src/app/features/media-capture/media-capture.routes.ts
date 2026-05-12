import { Routes } from '@angular/router';

export const MEDIA_CAPTURE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/media-capture.page').then((m) => m.MediaCapturePage),
  },
];
