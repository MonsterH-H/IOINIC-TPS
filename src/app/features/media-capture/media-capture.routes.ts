import { Routes } from '@angular/router';

export const MEDIA_CAPTURE_ROUTES: Routes = [
  {
    path: 'media-capture',
    loadComponent: () =>
      import('./pages/media-capture.page').then((m) => m.MediaCapturePage),
  },
];
