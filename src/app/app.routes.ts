import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      {
        path: 'home',
        loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
      },
      {
        path: 'notes',
        loadChildren: () => import('./features/notes/notes.routes').then(m => m.NOTES_ROUTES)
      },
      {
        path: 'calculator',
        loadChildren: () => import('./features/calculator/calculator.routes').then(m => m.CALCULATOR_ROUTES)
      },
      {
        path: 'converter',
        loadChildren: () => import('./features/converter/converter.routes').then(m => m.CONVERTER_ROUTES)
      },
      {
        path: 'jeu',
        loadChildren: () => import('./features/jeu/jeu.routes').then(m => m.JEU_ROUTES)
      },
      {
        path: 'weather',
        loadChildren: () => import('./features/weather/weather.routes').then(m => m.WEATHER_ROUTES)
      },
      {
        path: 'scan',
        loadChildren: () => import('./features/scan/scan.routes').then(m => m.SCAN_ROUTES)
      },
      {
        path: 'chatbot',
        loadChildren: () => import('./features/chatbot/chatbot.routes').then(m => m.CHATBOT_ROUTES),
      },
      {
        path: 'clipboard',
        loadChildren: () => import('./features/clipboard/clipboard.routes').then(m => m.CLIPBOARD_ROUTES),
      },
      {
        path: 'maps',
        loadChildren: () => import('./features/maps/maps.routes').then(m => m.MAPS_ROUTES),
      },
      {
        path: 'sms-message',
        loadChildren: () => import('./features/sms-message/sms-message.routes').then(m => m.SMS_MESSAGE_ROUTES),
      },
      {
        path: 'device-tools',
        loadChildren: () => import('./features/device-tools/device-tools.routes').then(m => m.DEVICE_TOOLS_ROUTES),
      },
      {
        path: 'media-capture',
        loadChildren: () => import('./features/media-capture/media-capture.routes').then(m => m.MEDIA_CAPTURE_ROUTES),
      },
      {
        path: 'audio',
        loadComponent: () => import('./features/audio/pages/audio/audio.page').then(m => m.AudioPage),
      },
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },
    ]
  },
  {
    path: '**',
    redirectTo: 'home'
  }
];
