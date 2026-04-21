import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  AlertController,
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
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
  RefresherCustomEvent,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  analyticsOutline,
  arrowDownOutline,
  arrowUpOutline,
  businessOutline,
  calendarOutline,
  cloudOfflineOutline,
  copyOutline,
  downloadOutline,
  filterOutline,
  flagOutline,
  gridOutline,
  listOutline,
  locationOutline,
  refreshOutline,
  removeOutline,
  searchOutline,
  statsChartOutline,
  syncOutline,
  thermometerOutline,
  timeOutline,
  trashOutline,
  trendingDownOutline,
  trendingUpOutline,
  waterOutline,
} from 'ionicons/icons';
import { Chart, registerables } from 'chart.js';
import { Subject, of } from 'rxjs';
import { switchMap, takeUntil } from 'rxjs/operators';

import { WeatherDatabaseService } from '../../../../core/services/database/weather-database';
import { WeatherHistory } from '../../../../core/models/weather.models';

Chart.register(...registerables);

type ViewMode = 'cards' | 'table' | 'chart';
type SortMode = 'date-desc' | 'date-asc' | 'temp-desc' | 'temp-asc';
type DateRange = 'all' | 'today' | '7d' | '30d';

@Component({
  selector: 'app-history',
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    FormsModule,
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
    IonRefresher,
    IonRefresherContent,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonSelect,
    IonSelectOption,
    IonSkeletonText,
    IonTitle,
    IonToolbar
],
})
export class HistoryPage implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('chartCanvas') chartCanvas?: ElementRef<HTMLCanvasElement>;

  private readonly weatherDb = inject(WeatherDatabaseService);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);
  private readonly destroy$ = new Subject<void>();
  private tempChart: Chart | null = null;

  readonly historyList = signal<WeatherHistory[]>([]);
  readonly isLoading = signal(true);
  readonly selectedCity = signal<string>('all');
  readonly viewMode = signal<ViewMode>('cards');
  readonly sortMode = signal<SortMode>('date-desc');
  readonly dateRange = signal<DateRange>('all');
  readonly searchTerm = signal<string>('');

  readonly cities = computed(() => {
    const set = new Set(this.historyList().map((h) => h.cityName));
    return Array.from(set).sort();
  });

  readonly filteredList = computed(() => {
    const city = this.selectedCity();
    const term = this.searchTerm().trim().toLowerCase();
    const range = this.dateRange();
    const sort = this.sortMode();

    const now = Date.now();
    const cutoffMap: Record<DateRange, number> = {
      all: 0,
      today: now - 24 * 60 * 60 * 1000,
      '7d': now - 7 * 24 * 60 * 60 * 1000,
      '30d': now - 30 * 24 * 60 * 60 * 1000,
    };
    const cutoff = cutoffMap[range];

    let list = this.historyList().filter((h) => {
      if (city !== 'all' && h.cityName !== city) return false;
      if (cutoff && new Date(h.timestamp).getTime() < cutoff) return false;
      if (term) {
        const haystack = `${h.cityName} ${h.country} ${h.weatherLabel}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });

    list = [...list];
    switch (sort) {
      case 'date-asc':
        list.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        break;
      case 'temp-desc':
        list.sort((a, b) => b.temperature - a.temperature);
        break;
      case 'temp-asc':
        list.sort((a, b) => a.temperature - b.temperature);
        break;
      case 'date-desc':
      default:
        list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        break;
    }

    return list;
  });

  readonly stats = computed(() => {
    const list = this.filteredList();
    if (!list.length) {
      return {
        avgTemp: 0,
        minTemp: 0,
        maxTemp: 0,
        avgHumidity: 0,
        mostFrequentCity: '-',
        totalRecords: 0,
        totalCities: 0,
      };
    }

    const temps = list.map((h) => h.temperature);
    const humidities = list.map((h) => h.humidity);

    const cityCount = new Map<string, number>();
    for (const h of list) {
      cityCount.set(h.cityName, (cityCount.get(h.cityName) || 0) + 1);
    }
    let mostFrequent = '-';
    let maxCount = 0;
    for (const [city, count] of cityCount) {
      if (count > maxCount) {
        maxCount = count;
        mostFrequent = city;
      }
    }

    return {
      avgTemp: Math.round(temps.reduce((a, b) => a + b, 0) / temps.length),
      minTemp: Math.min(...temps),
      maxTemp: Math.max(...temps),
      avgHumidity: Math.round(humidities.reduce((a, b) => a + b, 0) / humidities.length),
      mostFrequentCity: mostFrequent,
      totalRecords: list.length,
      totalCities: cityCount.size,
    };
  });

  constructor() {
    addIcons({
      analyticsOutline,
      arrowDownOutline,
      arrowUpOutline,
      businessOutline,
      calendarOutline,
      cloudOfflineOutline,
      copyOutline,
      downloadOutline,
      filterOutline,
      flagOutline,
      gridOutline,
      listOutline,
      locationOutline,
      refreshOutline,
      removeOutline,
      searchOutline,
      statsChartOutline,
      syncOutline,
      thermometerOutline,
      timeOutline,
      trashOutline,
      trendingDownOutline,
      trendingUpOutline,
      waterOutline,
    });
  }

  ngOnInit() {
    this.loadHistory();
  }

  ngAfterViewInit() {
    // chart rendering is triggered after data loads
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.tempChart?.destroy();
  }

  loadHistory() {
    this.isLoading.set(true);

    this.weatherDb.dbReady$
      .pipe(
        takeUntil(this.destroy$),
        switchMap((ready) => (ready ? this.weatherDb.getAllHistory(500) : of([]))),
      )
      .subscribe({
        next: (data) => {
          this.historyList.set(Array.isArray(data) ? data : []);
          this.isLoading.set(false);
          queueMicrotask(() => this.renderChart());
        },
        error: () => {
          this.historyList.set([]);
          this.isLoading.set(false);
        },
      });
  }

  refresh(event: RefresherCustomEvent) {
    this.loadHistory();
    setTimeout(() => event.target.complete(), 600);
  }

  setView(mode: ViewMode) {
    this.viewMode.set(mode);
    if (mode === 'chart') {
      queueMicrotask(() => this.renderChart());
    }
  }

  setSort(mode: SortMode) {
    this.sortMode.set(mode);
    queueMicrotask(() => this.renderChart());
  }

  setDateRange(range: DateRange) {
    this.dateRange.set(range);
    queueMicrotask(() => this.renderChart());
  }

  setCity(city: string) {
    this.selectedCity.set(city || 'all');
    queueMicrotask(() => this.renderChart());
  }

  onSearchInput(value: string | null | undefined) {
    this.searchTerm.set(value ?? '');
  }

  getVariation(index: number): number {
    const list = this.filteredList();
    if (index >= list.length - 1) return 0;
    return list[index].temperature - list[index + 1].temperature;
  }

  trackByRecord(_: number, item: WeatherHistory): number {
    return item.id ?? -1;
  }

  trackByCity(_: number, city: string): string {
    return city;
  }

  async deleteEntry(id: number | undefined) {
    if (id === undefined) return;

    const alert = await this.alertCtrl.create({
      header: 'Supprimer ce releve ?',
      message: 'Cette action est irreversible.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: () => {
            this.weatherDb.deleteRecord(id).subscribe(() => {
              this.toast('Releve supprime', 'success');
              this.loadHistory();
            });
          },
        },
      ],
    });
    await alert.present();
  }

  async clearAll() {
    const alert = await this.alertCtrl.create({
      header: 'Tout supprimer ?',
      message: `Vous allez supprimer ${this.historyList().length} releves. Cette action est irreversible.`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Tout supprimer',
          role: 'destructive',
          handler: () => {
            this.weatherDb.clearAllHistory().subscribe(() => {
              this.toast('Historique vide', 'success');
              this.loadHistory();
            });
          },
        },
      ],
    });
    await alert.present();
  }

  exportJson() {
    const data = this.filteredList();
    if (!data.length) {
      this.toast('Rien a exporter', 'warning');
      return;
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    this.triggerDownload(blob, `meteo-historique-${this.fileTimestamp()}.json`);
    this.toast(`${data.length} releves exportes`, 'success');
  }

  exportCsv() {
    const data = this.filteredList();
    if (!data.length) {
      this.toast('Rien a exporter', 'warning');
      return;
    }
    const headers = [
      'id', 'date', 'ville', 'pays', 'temperature', 'ressenti',
      'meteo', 'humidite', 'vent', 'min', 'max',
    ];
    const rows = data.map((h) => [
      h.id ?? '',
      h.timestamp,
      this.escapeCsv(h.cityName),
      this.escapeCsv(h.country),
      h.temperature,
      h.apparentTemperature,
      this.escapeCsv(h.weatherLabel),
      h.humidity,
      h.windSpeed,
      h.minTemp,
      h.maxTemp,
    ].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    this.triggerDownload(blob, `meteo-historique-${this.fileTimestamp()}.csv`);
    this.toast(`${data.length} releves exportes`, 'success');
  }

  async copyRecord(record: WeatherHistory) {
    const text = `${record.cityName} (${record.country}) - ${record.temperature}°C, ${record.weatherLabel}, humidite ${record.humidity}%, vent ${record.windSpeed} km/h - ${new Date(record.timestamp).toLocaleString('fr-FR')}`;
    try {
      await navigator.clipboard.writeText(text);
      this.toast('Copie dans le presse-papier', 'success');
    } catch {
      this.toast('Copie impossible', 'danger');
    }
  }

  private renderChart() {
    if (this.viewMode() !== 'chart') return;

    const canvas = this.chartCanvas?.nativeElement;
    if (!canvas) return;

    this.tempChart?.destroy();

    const data = this.filteredList().slice(0, 30).reverse();
    if (!data.length) return;

    this.tempChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: data.map((h) =>
          new Date(h.timestamp).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
        ),
        datasets: [
          {
            label: 'Temperature (°C)',
            data: data.map((h) => h.temperature),
            borderColor: '#0f766e',
            backgroundColor: 'rgba(15, 118, 110, 0.12)',
            tension: 0.35,
            fill: true,
            pointBackgroundColor: '#fff',
            pointBorderColor: '#0f766e',
            pointRadius: 4,
            pointHoverRadius: 6,
            borderWidth: 2.5,
          },
          {
            label: 'Ressenti (°C)',
            data: data.map((h) => h.apparentTemperature),
            borderColor: '#f97316',
            backgroundColor: 'rgba(249, 115, 22, 0.05)',
            tension: 0.35,
            fill: false,
            borderDash: [6, 4],
            pointRadius: 3,
            pointHoverRadius: 5,
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            labels: { color: '#334155', font: { weight: 600, size: 12 }, boxWidth: 14 },
          },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.92)',
            titleColor: '#fff',
            bodyColor: '#e2e8f0',
            padding: 12,
            cornerRadius: 10,
          },
        },
        scales: {
          y: {
            grid: { color: 'rgba(15, 23, 42, 0.06)' },
            ticks: { color: '#64748b', font: { size: 11 } },
          },
          x: {
            grid: { display: false },
            ticks: { color: '#64748b', font: { size: 11 }, maxRotation: 0, autoSkip: true },
          },
        },
      },
    });
  }

  private escapeCsv(value: string | undefined | null): string {
    const v = String(value ?? '');
    if (/[",\n]/.test(v)) {
      return `"${v.replace(/"/g, '""')}"`;
    }
    return v;
  }

  private fileTimestamp(): string {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
  }

  private triggerDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  private async toast(message: string, color: 'success' | 'warning' | 'danger') {
    const t = await this.toastCtrl.create({ message, duration: 1800, color, position: 'bottom' });
    await t.present();
  }
}