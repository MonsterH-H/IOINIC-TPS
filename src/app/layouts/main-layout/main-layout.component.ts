import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  book,
  bookOutline,
  calculator,
  calculatorOutline,
  chatbubbleEllipses,
  clipboard,
  cloudyNightOutline,
  construct,
  documentText,
  documentTextOutline,
  dice,
  diceOutline,
  home,
  homeOutline,
  images,
  imagesOutline,
  locationOutline,
  mail,
  map,
  rainy,
  rainyOutline,
  swapHorizontal,
  swapHorizontalOutline,
  constructOutline,
  hardwareChipOutline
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
    { title: 'Scan IA', url: '/scan', icon: 'document-text' },
    { title: 'Chatbot Premium', url: '/chatbot', icon: 'chatbubble-ellipses' },
    { title: 'Presse-papiers', url: '/clidboard', icon: 'clipboard' },
    { title: 'Maps Premium', url: '/maps', icon: 'map' },
    { title: 'Messages Premium', url: '/sms-message', icon: 'mail' },
    { title: 'Mediatheque', url: '/media-capture', icon: 'images' },
    { title: 'Outils Hardware', url: '/device-tools', icon: 'construct' },
  ];

  constructor() {
    addIcons({
      book,
      bookOutline,
      calculator,
      calculatorOutline,
      chatbubbleEllipses,
      clipboard,
      cloudyNightOutline,
      documentText,
      documentTextOutline,
      dice,
      diceOutline,
      home,
      homeOutline,
      images,
      imagesOutline,
      locationOutline,
      mail,
      map,
      rainy,
      rainyOutline,
      swapHorizontal,
      swapHorizontalOutline,
      construct,
      constructOutline
    });
  }

  isActive(url: string): boolean {
    return this.router.url.startsWith(url);
  }
}
