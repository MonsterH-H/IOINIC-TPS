import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  analytics,
  analyticsOutline,
  book,
  bookOutline,
  calculator,
  calculatorOutline,
  chatbubbleEllipses,
  clipboard,
  cloudyNightOutline,
  construct,
  constructOutline,
  documentText,
  documentTextOutline,
  dice,
  diceOutline,
  hardwareChipOutline,
  home,
  homeOutline,
  images,
  imagesOutline,
  mail,
  map,
  mic,
  micOutline,
  people,
  peopleOutline,
  qrCodeOutline,
  rainy,
  rainyOutline,
  send,
  sendOutline,
  swapHorizontal,
  swapHorizontalOutline,
} from 'ionicons/icons';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, IonicModule],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss'],
})
export class MainLayoutComponent {
  private readonly router = inject(Router);

  readonly appPages = [
    { title: 'Accueil', url: '/home', icon: 'home' },
    { title: 'Notes', url: '/notes', icon: 'book' },
    { title: 'Calculatrice', url: '/calculator', icon: 'calculator' },
    { title: 'Convertisseur', url: '/converter', icon: 'swap-horizontal' },
    { title: 'Jeu Hasard', url: '/jeu', icon: 'dice' },
    { title: 'Meteo', url: '/weather', icon: 'rainy' },
    { title: 'Historique meteo', url: '/weather/history', icon: 'analytics' },
    { title: 'Scan IA', url: '/scan', icon: 'document-text' },
    { title: 'Lecteur QR', url: '/scan', icon: 'qr-code', queryParams: { mode: 'qr' } },
    { title: 'Chatbot Premium', url: '/chatbot', icon: 'chatbubble-ellipses' },
    { title: 'Presse-papiers', url: '/clipboard', icon: 'clipboard' },
    { title: 'Maps Premium', url: '/maps', icon: 'map' },
    { title: 'Messages Premium', url: '/sms-message', icon: 'mail' },
    { title: 'Nouveau SMS', url: '/sms-message/compose', icon: 'send' },
    { title: 'Contacts', url: '/sms-message/contacts', icon: 'people' },
    { title: 'Gmail', url: '/sms-message/gmail', icon: 'mail' },
    { title: 'Mediatheque', url: '/media-capture', icon: 'images' },
    { title: 'Outils appareil', url: '/device-tools', icon: 'construct' },
    { title: 'Audio Studio', url: '/audio', icon: 'mic' },
  ];

  constructor() {
    addIcons({
      analytics,
      analyticsOutline,
      book,
      bookOutline,
      calculator,
      calculatorOutline,
      chatbubbleEllipses,
      clipboard,
      cloudyNightOutline,
      construct,
      constructOutline,
      documentText,
      documentTextOutline,
      dice,
      diceOutline,
      hardwareChipOutline,
      home,
      homeOutline,
      images,
      imagesOutline,
      mail,
      map,
      mic,
      micOutline,
      people,
      peopleOutline,
      qrCodeOutline,
      rainy,
      rainyOutline,
      send,
      sendOutline,
      swapHorizontal,
      swapHorizontalOutline,
    });
  }

  isActive(url: string): boolean {
    return this.router.url.startsWith(url);
  }
}
