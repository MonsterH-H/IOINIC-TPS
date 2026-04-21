import { DatePipe, CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { 
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, 
  IonIcon, IonContent, IonRefresher, IonRefresherContent, 
  IonCard, IonSkeletonText, IonSegment, IonSegmentButton, 
  IonLabel, IonBadge, RefresherCustomEvent, AlertController 
} from '@ionic/angular/standalone';
import { WeatherDatabaseService } from '../../../../core/services/database/weather-database';
import { WeatherHistory } from '../../../../core/models/weather.models';
import { ModalController } from '@ionic/angular';
import { Chart, registerables } from 'chart.js';
import { Subject } from 'rxjs';
import { takeUntil, switchMap } from 'rxjs/operators';
import { addIcons } from 'ionicons';
import { 
  syncOutline, thermometerOutline, trendingUpOutline, 
  locationOutline, analyticsOutline, businessOutline, 
  calendarOutline, waterOutline, flagOutline, trashOutline,
  cloudOfflineOutline, chevronDownCircleOutline, trendingDownOutline,
  removeOutline, gridOutline, listOutline, compassOutline
} from 'ionicons/icons';

Chart.register(...registerables);

@Component({
  selector: 'app-history',
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    DatePipe,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, 
    IonIcon, IonContent, IonRefresher, IonRefresherContent, 
    IonCard, IonSkeletonText, IonSegment, IonSegmentButton, 
    IonLabel, IonBadge
  ]
})
export class HistoryPage implements OnInit, OnDestroy {
  historyList: WeatherHistory[] = [];
  filteredList: WeatherHistory[] = [];
  isLoading = true;
  selectedCity = 'all';
  viewMode: 'cards' | 'table' = 'cards';
  cities: string[] = [];
  stats = {
    avgTemp: 0,
    minTemp: 0,
    maxTemp: 0,
    mostFrequentCity: '',
    totalRecords: 0
  };
  private destroy$ = new Subject<void>();
  private tempChart: Chart | null = null;

  constructor(
    private weatherDb: WeatherDatabaseService,
    private modalCtrl: ModalController,
    private alertCtrl: AlertController
  ) {
    addIcons({
      syncOutline, thermometerOutline, trendingUpOutline, 
      locationOutline, analyticsOutline, businessOutline, 
      calendarOutline, waterOutline, flagOutline, trashOutline,
      cloudOfflineOutline, chevronDownCircleOutline, trendingDownOutline,
      removeOutline, gridOutline, listOutline, compassOutline
    });
  }

  getVariation(index: number): number {
    if (index >= this.filteredList.length - 1) return 0;
    return this.filteredList[index].temperature - this.filteredList[index + 1].temperature;
  }

  toggleView() {
    this.viewMode = this.viewMode === 'cards' ? 'table' : 'cards';
  }

  async ngOnInit() {
    await this.loadHistory();
  }

  async loadHistory() {
    this.isLoading = true;
    
    this.weatherDb.dbReady$
      .pipe(
        takeUntil(this.destroy$),
        switchMap(ready => {
          if (!ready) return [];
          return this.weatherDb.getAllHistory(100);
        })
      )
      .subscribe({
        next: (data: WeatherHistory[]) => {
          if (Array.isArray(data)) {
            this.historyList = data;
            this.filteredList = [...data];
            this.extractCities();
            this.computeStats();
            this.renderChart();
          }
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error(err);
          this.isLoading = false;
        }
      });
  }

  extractCities() {
    const unique = new Set(this.historyList.map(h => h.cityName));
    this.cities = Array.from(unique);
  }

  computeStats() {
    if (this.historyList.length === 0) return;
    const temps = this.historyList.map(h => h.temperature);
    this.stats.avgTemp = Math.round(temps.reduce((a, b) => a + b, 0) / temps.length);
    this.stats.minTemp = Math.min(...temps);
    this.stats.maxTemp = Math.max(...temps);

    const cityCount = new Map<string, number>();
    this.historyList.forEach(h => cityCount.set(h.cityName, (cityCount.get(h.cityName) || 0) + 1));
    let maxCount = 0;
    let mostFrequent = '';
    for (const [city, count] of cityCount.entries()) {
      if (count > maxCount) {
        maxCount = count;
        mostFrequent = city;
      }
    }
    this.stats.mostFrequentCity = mostFrequent;
    this.stats.totalRecords = this.historyList.length;
  }

  filterByCity(city: any) {
    const selected = city?.toString() || 'all';
    this.selectedCity = selected;
    if (selected === 'all') {
      this.filteredList = [...this.historyList];
    } else {
      this.filteredList = this.historyList.filter(h => h.cityName === selected);
    }
    this.renderChart(); // met à jour le graphique
  }

  renderChart() {
    const ctx = document.getElementById('tempTrendChart') as HTMLCanvasElement;
    if (!ctx) return;
    if (this.tempChart) this.tempChart.destroy();

    const last7 = this.filteredList.slice(0, 7).reverse();
    this.tempChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: last7.map(h => new Date(h.timestamp).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })),
        datasets: [{
          label: 'Température (°C)',
          data: last7.map(h => h.temperature),
          borderColor: '#4c9aff',
          backgroundColor: 'rgba(76, 154, 255, 0.1)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#fff',
          pointBorderColor: '#4c9aff',
          pointRadius: 5,
          pointHoverRadius: 7
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { color: '#ffffff', font: { weight: 'bold' } } },
          tooltip: { backgroundColor: 'rgba(0,0,0,0.8)', titleColor: '#fff', bodyColor: '#ddd' }
        },
        scales: {
          y: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#fff' } },
          x: { ticks: { color: '#fff' } }
        }
      }
    });
  }

  async deleteEntry(id: number) {
    await this.weatherDb.deleteRecord(id).subscribe(() => this.loadHistory());
  }

  async clearAll() {
    const alert = await this.alertCtrl.create({
      header: 'Confirmation',
      message: 'Voulez-vous vraiment supprimer tout l\'historique ? Cette action est irréversible.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { 
          text: 'Supprimer', 
          role: 'destructive',
          handler: () => {
            this.weatherDb.clearAllHistory().subscribe(() => this.loadHistory());
          }
        }
      ]
    });
    await alert.present();
  }

  refresh(event: RefresherCustomEvent) {
    this.loadHistory();
    setTimeout(() => event.target.complete(), 800);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.tempChart) this.tempChart.destroy();
  }
}