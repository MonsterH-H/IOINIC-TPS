import { CommonModule, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonTitle,
  IonToolbar,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  analyticsOutline,
  cloudyNightOutline,
  locationOutline,
  rainyOutline,
  refreshOutline,
  searchOutline,
  thermometerOutline,
  trendingUpOutline,
  waterOutline,
} from 'ionicons/icons';

import {
  WeatherCityResult,
  WeatherDashboard,
  WeatherDayData,
} from '../../../core/models/weather.models';
import { WeatherService } from '../../../core/services/weather.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-weather',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DatePipe,
    IonBackButton,
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonChip,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonRefresher,
    IonRefresherContent,
    IonSearchbar,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './weather.page.html',
  styleUrls: ['./weather.page.scss'],
})
export class WeatherPage {
  private readonly router = inject(Router);
  private readonly weatherService = inject(WeatherService);
  private readonly defaultCity: WeatherCityResult = {
    id: 0,
    name: environment.weather.city,
    country: 'Maroc',
    latitude: environment.weather.latitude,
    longitude: environment.weather.longitude,
    timezone: environment.weather.timezone,
  };

  readonly query = signal(environment.weather.city);
  readonly loading = signal(true);
  readonly searching = signal(false);
  readonly error = signal('');
  readonly searchResults = signal<WeatherCityResult[]>([]);
  readonly recentCities = signal<WeatherCityResult[]>(this.weatherService.getRecentCities());
  readonly selectedCity = signal<WeatherCityResult>(this.recentCities()[0] ?? this.defaultCity);
  readonly dashboard = signal<WeatherDashboard | null>(null);

  readonly timeline = computed(() => {
    const dashboard = this.dashboard();
    return dashboard ? [...dashboard.history, ...dashboard.forecast] : [];
  });

  readonly chartPoints = computed(() => {
    const values = this.timeline().map((item) => item.average);
    if (!values.length) {
      return '';
    }

    const max = Math.max(...values);
    const min = Math.min(...values);
    const spread = Math.max(max - min, 1);

    return values
      .map((value, index) => {
        const x = (index / Math.max(values.length - 1, 1)) * 100;
        const y = 100 - ((value - min) / spread) * 100;
        return `${x},${y}`;
      })
      .join(' ');
  });

  readonly variationSummary = computed(() => {
    const items = this.timeline();
    if (items.length < 2) {
      return 'Variation indisponible';
    }

    const first = items[0].average;
    const last = items[items.length - 1].average;
    const delta = last - first;
    const prefix = delta > 0 ? '+' : '';
    return `${prefix}${delta}° sur ${items.length} jours`;
  });

  constructor() {
    addIcons({
      analyticsOutline,
      cloudyNightOutline,
      locationOutline,
      rainyOutline,
      refreshOutline,
      searchOutline,
      thermometerOutline,
      trendingUpOutline,
      waterOutline,
    });

    this.loadWeather(this.selectedCity());
  }

  searchCity(): void {
    const query = this.query().trim();
    if (!query) {
      this.searchResults.set([]);
      return;
    }

    this.searching.set(true);
    this.weatherService.searchCities(query).subscribe({
      next: (results) => {
        this.searchResults.set(results);
        this.searching.set(false);
      },
      error: () => {
        this.error.set('La recherche de ville a echoue.');
        this.searching.set(false);
      },
    });
  }

  selectCity(city: WeatherCityResult, event?: RefresherCustomEvent): void {
    this.selectedCity.set(city);
    this.query.set(city.name);
    this.searchResults.set([]);
    this.weatherService.saveRecentCity(city);
    this.recentCities.set(this.weatherService.getRecentCities());
    this.loadWeather(city, event);
  }

  goToHistory() {
    console.log('🚀 Navigation vers historique...');
    this.router.navigate(['/weather/history']);
  }

  refresh(event?: RefresherCustomEvent): void {
    this.loadWeather(this.selectedCity(), event);
  }

  trackByDate(_: number, item: WeatherDayData): string {
    return `${item.type}-${item.date}`;
  }

  private loadWeather(city: WeatherCityResult, event?: RefresherCustomEvent): void {
    this.loading.set(true);
    this.error.set('');

    this.weatherService.getWeatherDashboard(city).subscribe({
      next: (dashboard) => {
        this.dashboard.set(dashboard);
        this.loading.set(false);
        event?.target.complete();
      },
      error: () => {
        this.error.set('Les donnees meteo n ont pas pu etre chargees.');
        this.loading.set(false);
        event?.target.complete();
      },
    });
  }
}
