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
  clipboardOutline,
  cloudyNightOutline,
  compassOutline,
  constructOutline,
  mapOutline,
  partlySunnyOutline,
  refreshOutline,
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
      id: 'weather-history',
      title: 'Historique meteo',
      module: 'Meteo detaillee',
      description: 'Consultation de l historique complet et des tendances meteo.',
      route: '/weather/history',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour analyse',
      duration: 'TP court',
      tags: ['Historique', 'Stats', 'Meteo'],
      accent: '#0ea5e9',
    },
    {
      id: 'scan',
      title: 'Scan intelligent',
      module: 'Vision + OCR + LLM',
      description: 'Capture camera, image ou video, analyse IA et redaction automatique.',
      route: '/scan',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour demo IA',
      duration: 'TP avance',
      tags: ['Camera', 'Video', 'HuggingFace'],
      accent: '#c2410c',
    },
    {
      id: 'scan-qr',
      title: 'Lecteur QR',
      module: 'Scan mobile',
      description: 'Acces direct au mode QR pour scanner rapidement depuis le mobile.',
      route: '/scan',
      queryParams: { mode: 'qr' },
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour usage mobile',
      duration: 'TP court',
      tags: ['QR', 'Camera', 'Mobile'],
      accent: '#f97316',
    },
    {
      id: 'chatbot',
      title: 'Chatbot Premium',
      module: 'Hugging Face Chat',
      description: 'Conversation IA en francais avec requetes directes vers Hugging Face.',
      route: '/chatbot',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour demo dialogue IA',
      duration: 'TP avance',
      tags: ['HuggingFace', 'Chat', 'Premium'],
      accent: '#0f766e',
    },
    {
      id: 'clipboard',
      title: 'Clipboard Premium',
      module: 'Gestion du presse-papiers',
      description: 'Copie, colle et stocke du texte localement sans backend.',
      route: '/clipboard',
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
      description: 'Communication unifiee avec SMS, contacts et espace Gmail.',
      route: '/sms-message',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour communication',
      duration: 'TP avance',
      tags: ['SMS', 'Contacts', 'Gmail'],
      accent: '#7c2d12',
    },
    {
      id: 'sms-compose',
      title: 'Nouveau SMS',
      module: 'Messagerie',
      description: 'Redaction et envoi de messages depuis une interface dediee.',
      route: '/sms-message/compose',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour demo envoi',
      duration: 'TP court',
      tags: ['SMS', 'Envoi', 'Formulaire'],
      accent: '#9a3412',
    },
    {
      id: 'sms-contacts',
      title: 'Contacts',
      module: 'Carnet d adresses',
      description: 'Consultation des contacts relies au module de communication.',
      route: '/sms-message/contacts',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour navigation',
      duration: 'TP court',
      tags: ['Contacts', 'Liste', 'Mobile'],
      accent: '#7c3aed',
    },
    {
      id: 'sms-gmail',
      title: 'Gmail',
      module: 'Messagerie email',
      description: 'Espace Gmail integre au module Messages Premium.',
      route: '/sms-message/gmail',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour consultation',
      duration: 'TP court',
      tags: ['Gmail', 'Email', 'Communication'],
      accent: '#2563eb',
    },
    {
      id: 'media-capture',
      title: 'Mediatheque TP',
      module: 'Capture multimedia',
      description: 'Import et stockage local d images et de videos avec galerie mobile.',
      route: '/media-capture',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour demo media',
      duration: 'TP moyen',
      tags: ['Image', 'Video', 'Stockage'],
      accent: '#0f766e',
    },
    {
      id: 'device-tools',
      title: 'Outils appareil',
      module: 'Capteurs natifs',
      description: 'Lampe torche, haptique et scanner QR ou code-barres avec historique.',
      route: '/device-tools',
      status: 'disponible',
      progress: 100,
      dueLabel: 'Pret pour tests mobile',
      duration: 'TP avance',
      tags: ['QR', 'Haptique', 'Flash'],
      accent: '#334155',
    },
    {
      id: 'audio',
      title: 'Audio Studio',
      module: 'Capture audio',
      route: '/audio',
      description: 'Enregistrement micro, pause, reprise et lecture locale.',
      status: 'en-cours',
      progress: 78,
      dueLabel: 'Interface mobile a finaliser',
      duration: 'TP moyen',
      tags: ['Micro', 'Media', 'Lecture'],
      accent: '#be123c',
    },
  ]);

  readonly modules = signal<ModuleSummary[]>([
    { name: 'Fondamentaux UI', count: 4, icon: 'partly-sunny-outline', accent: '#0f766e' },
    { name: 'Services et API', count: 4, icon: 'water-outline', accent: '#1d4ed8' },
    { name: 'IA et communication', count: 6, icon: 'compass-outline', accent: '#7c3aed' },
    { name: 'Mobile et capteurs', count: 4, icon: 'construct-outline', accent: '#ea580c' },
  ]);

  readonly metrics = computed<DashboardMetric[]>(() => {
    const tps = this.tps();
    const inProgress = tps.filter((tp) => tp.status === 'en-cours').length;
    const averageProgress = Math.round(tps.reduce((sum, tp) => sum + tp.progress, 0) / tps.length);

    return [
      {
        label: 'TP disponibles',
        value: String(tps.length),
        detail: 'modules reels visibles sur l accueil',
        icon: 'checkmark-circle-outline',
      },
      {
        label: 'En cours',
        value: String(inProgress),
        detail: 'TP a consolider avant presentation',
        icon: 'calendar-outline',
      },
      {
        label: 'Avancement',
        value: `${averageProgress}%`,
        detail: 'moyenne globale des TP existants',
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
      clipboardOutline,
      cloudyNightOutline,
      compassOutline,
      constructOutline,
      mapOutline,
      partlySunnyOutline,
      refreshOutline,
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
