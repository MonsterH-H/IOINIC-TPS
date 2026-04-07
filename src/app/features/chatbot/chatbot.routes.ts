import { Routes } from '@angular/router';

export const CHATBOT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/chatbot.page').then((m) => m.ChatbotPage),
  },
];
