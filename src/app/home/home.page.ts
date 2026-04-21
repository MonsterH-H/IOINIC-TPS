import { CommonModule, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { IonicModule, RefresherCustomEvent } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  analyticsOutline,
  arrowForwardOutline,
  bookOutline,
  calendarOutline,
  checkmarkCircleOutline,
  chatbubbleEllipses,
  clipboardOutline,
  cloudyNightOutline,
  compassOutline,
  constructOutline,
  locationOutline,
  mapOutline,
  partlySunnyOutline,
  refreshOutline,
  timeOutline,
  waterOutline,
} from 'ionicons/icons';

import {
  DashboardMetric,
  ModuleSummary,
  TpItem,
  TpStatus,
} from '../core/models/dashboard.models';
import { WeatherSnapshot } from '../core/models/weather.models';
import { WeatherService } from '../core/services/weather.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule, DatePipe],
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage {
  private readonly weatherService = inject(WeatherService);

  readonly activeFilter = signal<'tous' | TpStatus>('tous');
  readonly isWeatherLoading = signal(true);
  readonly weatherError = signal('');
  readonly weather = signal<WeatherSnapshot | null>(null);

  // Commentaire en francais : cette liste sert de base evolutive pour les TP actuels et futurs.
  readonly tps = signal<TpItem[]>([
    {
      id: 'notes',
      title: 'Gestion des notes',
      module: 'Ionic Components',
      description: 'CRUD complet avec liste, detail et formulaire reutilisable.',
      route: '/notes',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Disponible maintenant',
      duration: 'TP court',
      tags: ['Formulaires', 'Liste', 'Standalone'],
      accent: '#0f766e',
    },
    {
      id: 'calculator',
      title: 'Calculatrice',
      module: 'UI interactive',
      description: 'Logique de calcul, affichage separe et boutons modulaires.',
      route: '/calculator',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret a presenter',
      duration: 'TP court',
      tags: ['Composants', 'Etat', 'UX'],
      accent: '#1d4ed8',
    },
    {
      id: 'converter',
      title: 'Convertisseur',
      module: 'Services',
      description: 'Conversion dynamique avec service dedie et composants specialises.',
      route: '/converter',
      status: 'en-cours',
      progress: 72,
      dueLabel: 'A consolider cette semaine',
      duration: 'TP moyen',
      tags: ['Service', 'Validation', 'Resultats'],
      accent: '#7c3aed',
    },
    {
      id: 'jeu',
      title: 'Jeu du hasard',
      module: 'Interactions',
      description: 'Experience ludique avec navigation simple et retours visuels.',
      route: '/jeu',
      status: 'en-cours',
      progress: 64,
      dueLabel: 'Tests UX a finir',
      duration: 'TP court',
      tags: ['Animation', 'Etat', 'Navigation'],
      accent: '#ea580c',
    },
    {
      id: 'weather',
      title: 'Meteo dynamique',
      module: 'API Open-Meteo',
      description: 'Recherche de ville, historique journalier, previsions et tendance graphique.',
      route: '/weather',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Connecte en temps reel',
      duration: 'TP avance',
      tags: ['API', 'Graphique', 'Historique'],
      accent: '#0891b2',
    },
    {
      id: 'scan',
      title: 'Scan intelligent',
      module: 'Vision + OCR + LLM',
      description: 'Capture camera, image ou video, analyse Hugging Face et redaction automatique pour facture ou objet.',
      route: '/scan',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour demo IA',
      duration: 'TP avance',
      tags: ['Camera', 'Video', 'HuggingFace'],
      accent: '#c2410c',
    },
    {
      id: 'chatbot',
      title: 'Chatbot Premium',
      module: 'Hugging Face Chat',
      description: 'Conversation IA en francais avec requetes directes vers l API Hugging Face.',
      route: '/chatbot',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour demo dialogue IA',
      duration: 'TP avance',
      tags: ['HuggingFace', 'Chat', 'Premium'],
      accent: '#0f766e',
    },
    {
      id: 'clidboard',
      title: 'Clipboard Premium',
      module: 'Gestion du presse-papiers',
      description: 'Copie, colle et stocke du texte dans le navigateur sans backend.',
      route: '/clidboard',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour usage rapide',
      duration: 'TP court',
      tags: ['Clipboard', 'UX', 'Web'],
      accent: '#1d4ed8',
    },
    {
      id: 'maps',
      title: 'Maps Premium',
      module: 'OpenStreetMap',
      description: 'Recherche d adresse, position actuelle et vue cartographique embarquee.',
      route: '/maps',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour demo carto',
      duration: 'TP moyen',
      tags: ['Map', 'Geolocalisation', 'OSM'],
      accent: '#0891b2',
    },
    {
      id: 'sms-message',
      title: 'Messages Premium',
      module: 'SMS + Contacts + Gmail',
      description: 'Communication unifiée : SMS, gestion des contacts et emails Gmail intégrés.',
      route: '/sms-message',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour communication',
      duration: 'TP avance',
      tags: ['SMS', 'Contacts', 'Gmail'],
      accent: '#7c2d12',
    },
    {
      id: 'api',
      title: 'TP API distante',
      module: 'Integration reseau',
      description: 'Espace prevu pour une future connexion API, cache et gestion d erreurs.',
      status: 'a-venir',
      progress: 12,
      dueLabel: 'Planifie pour le prochain sprint',
      duration: 'TP avance',
      tags: ['HTTP', 'Stockage', 'Synchronisation'],
      accent: '#b45309',
    },
    {
      id: 'auth',
      title: 'TP authentification',
      module: 'Securite',
      description: 'Structure reservee pour login, guard et persistance de session.',
      status: 'a-venir',
      progress: 5,
      dueLabel: 'Backlog prioritaire',
      duration: 'TP avance',
      tags: ['Guard', 'Token', 'Session'],
      accent: '#be123c',
    },
  ]);

  readonly modules = signal<ModuleSummary[]>([
    { name: 'Ionic UI', count: 6, icon: 'partly-sunny-outline', accent: '#0f766e' },
    { name: 'Services', count: 4, icon: 'water-outline', accent: '#1d4ed8' },
    { name: 'Architecture', count: 4, icon: 'compass-outline', accent: '#7c3aed' },
    { name: 'Composants', count: 6, icon: 'construct-outline', accent: '#ea580c' },
  ]);

  readonly metrics = computed<DashboardMetric[]>(() => {
    const tps = this.tps();
    const available = tps.filter((tp) => tp.status !== 'a-venir').length;
    const planned = tps.filter((tp) => tp.status === 'a-venir').length;
    const averageProgress = Math.round(tps.reduce((sum, tp) => sum + tp.progress, 0) / tps.length);

    return [
      {
        label: 'TP actifs',
        value: String(available),
        detail: 'modules deja consultables',
        icon: 'checkmark-circle-outline',
      },
      {
        label: 'A venir',
        value: String(planned),
        detail: 'espaces deja prepares',
        icon: 'calendar-outline',
      },
      {
        label: 'Avancement',
        value: `${averageProgress}%`,
        detail: 'niveau global du semestre',
        icon: 'analytics-outline',
      },
    ];
  });

  readonly featuredTp = computed(() => this.tps().find((tp) => tp.status === 'en-cours') ?? this.tps()[0]);
  readonly filteredTps = computed(() => {
    const filter = this.activeFilter();
    return filter === 'tous' ? this.tps() : this.tps().filter((tp) => tp.status === filter);
  });

  constructor() {
    addIcons({
      analyticsOutline,
      arrowForwardOutline,
      bookOutline,
      calendarOutline,
      checkmarkCircleOutline,
      chatbubbleEllipses,
      clipboardOutline,
      cloudyNightOutline,
      compassOutline,
      constructOutline,
      locationOutline,
      mapOutline,
      partlySunnyOutline,
      refreshOutline,
      timeOutline,
      waterOutline,
    });

    this.loadWeather();
  }

  setFilter(filter: 'tous' | TpStatus): void {
    this.activeFilter.set(filter);
  }

  trackByTp(_: number, tp: TpItem): string {
    return tp.id;
  }

  refreshDashboard(event?: RefresherCustomEvent): void {
    this.loadWeather(event);
  }

  canOpenTp(tp: TpItem): boolean {
    return Boolean(tp.route);
  }

  getStatusLabel(status: TpStatus): string {
    const labels: Record<TpStatus, string> = {
      disponible: 'Disponible',
      'en-cours': 'En cours',
      'a-venir': 'A venir',
    };

    return labels[status];
  }

  getWeatherIcon(code: number | undefined): string {
    if (code === undefined) {
      return 'cloudy-night-outline';
    }

    return code <= 2 ? 'partly-sunny-outline' : 'cloudy-night-outline';
  }

  private loadWeather(event?: RefresherCustomEvent): void {
    this.isWeatherLoading.set(true);
    this.weatherError.set('');

    this.weatherService.getCurrentWeather().subscribe({
      next: (snapshot) => {
        this.weather.set(snapshot);
        this.isWeatherLoading.set(false);
        event?.target.complete();
      },
      error: () => {
        this.weatherError.set('La meteo n a pas pu etre chargee pour le moment.');
        this.isWeatherLoading.set(false);
        event?.target.complete();
      },
    });
  }
}
