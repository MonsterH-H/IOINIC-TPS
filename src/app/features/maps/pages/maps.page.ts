import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonMenuButton,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  locationOutline,
  locateOutline,
  mapOutline,
  searchOutline
} from 'ionicons/icons';
import { HttpClient } from '@angular/common/http';

interface LocationResult {
  display_name: string;
  lat: string;
  lon: string;
}

@Component({
  selector: 'app-maps',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonBackButton,
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonMenuButton,
    IonText,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './maps.page.html',
  styleUrls: ['./maps.page.scss'],
})
export class MapsPage {
  readonly searchOutline = searchOutline;
  readonly locateOutline = locateOutline;
  readonly locationOutline = locationOutline;
  readonly mapOutline = mapOutline;

  private readonly http = inject(HttpClient);
  private readonly sanitizer = inject(DomSanitizer);

  readonly searchQuery = signal('');
  readonly searchResults = signal<LocationResult[]>([]);
  readonly selectedLocation = signal<LocationResult | null>(null);
  readonly mapUrl = signal<SafeResourceUrl | null>(null);
  readonly loading = signal(false);
  readonly status = signal('Recherche une adresse ou utilise ta position actuelle.');
  readonly error = signal('');

  readonly canSearch = computed(
    () => Boolean(this.searchQuery().trim()) && !this.loading()
  );

  constructor() {
    addIcons({ locationOutline, locateOutline, mapOutline, searchOutline });
  }

  async searchLocation(): Promise<void> {
    const query = this.searchQuery().trim();

    if (!query) {
      this.error.set('Saisis une adresse, une ville ou un lieu à rechercher.');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.status.set('Recherche OpenStreetMap en cours...');

    try {
      const results = await this.http
        .get<LocationResult[]>(
          `https://nominatim.openstreetmap.org/search?format=json&limit=6&q=${encodeURIComponent(query)}`
        )
        .toPromise();

      this.searchResults.set(results ?? []);

      if (!results?.length) {
        this.status.set('Aucun résultat trouvé pour cette recherche.');
        this.selectedLocation.set(null);
        this.mapUrl.set(null);
      } else {
        this.status.set('Résultats trouvés. Sélectionne un lieu pour afficher la carte.');
      }
    } catch (err) {
      console.error(err);
      this.error.set('Impossible de récupérer les résultats. Vérifie ta connexion.');
      this.status.set('Erreur pendant la recherche.');
      this.searchResults.set([]);
      this.selectedLocation.set(null);
      this.mapUrl.set(null);
    } finally {
      this.loading.set(false);
    }
  }

  async locateMe(): Promise<void> {
    if (!navigator.geolocation) {
      this.error.set('La géolocalisation n’est pas disponible sur cet appareil.');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.status.set('Récupération de ta position en cours...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        const location: LocationResult = {
          display_name: 'Position actuelle',
          lat: String(lat),
          lon: String(lon),
        };

        this.searchResults.set([]);
        this.selectLocation(location);
        this.status.set('Ta position actuelle a été localisée avec succès.');
        this.loading.set(false);
      },
      (error) => {
        console.error(error);
        this.error.set('Impossible d’obtenir la position. Vérifie les permissions.');
        this.status.set('Échec de la géolocalisation.');
        this.loading.set(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  }

  selectLocation(location: LocationResult): void {
    this.selectedLocation.set(location);
    this.mapUrl.set(this.buildMapUrl(Number(location.lat), Number(location.lon)));
    this.status.set('Carte mise à jour pour le lieu sélectionné.');
  }

  private buildMapUrl(lat: number, lon: number): SafeResourceUrl {
    const delta = 0.03;
    const minLon = lon - delta;
    const minLat = lat - delta;
    const maxLon = lon + delta;
    const maxLat = lat + delta;

    const url =
      `https://www.openstreetmap.org/export/embed.html?bbox=${minLon}%2C${minLat}%2C${maxLon}%2C${maxLat}&layer=mapnik&marker=${lat}%2C${lon}`;

    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
}
