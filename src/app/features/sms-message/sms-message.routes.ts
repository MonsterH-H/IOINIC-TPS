import { Routes } from '@angular/router';

export const SMS_MESSAGE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/sms-list.page').then(m => m.SmsListPage)
  },
  {
    path: 'contacts',
    loadComponent: () => import('./pages/contacts.page').then(m => m.ContactsPage)
  },
  {
    path: 'gmail',
    loadComponent: () => import('./pages/gmail.page').then(m => m.GmailPage)
  },
  {
    path: 'compose',
    loadComponent: () => import('./pages/sms-compose.page').then(m => m.SmsComposePage)
  }
];