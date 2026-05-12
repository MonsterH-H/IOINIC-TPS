import { Component, OnDestroy, OnInit, signal, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
  IonBackButton, IonCard, IonCardHeader, IonCardTitle,
  IonCardContent, IonButton, IonIcon, IonBadge, IonChip,
  IonLabel, IonMenuButton, AlertController, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  flashlightOutline, scanOutline, playOutline,
  stopCircleOutline, qrCodeOutline, flashlight,
  barcodeOutline, pulseOutline, copyOutline, openOutline,
  trashOutline, phonePortraitOutline, hardwareChipOutline,
  informationCircleOutline, checkmarkCircle, alertCircleOutline,
  timeOutline, sparklesOutline
} from 'ionicons/icons';
import { Torch } from '@capawesome/capacitor-torch';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Capacitor } from '@capacitor/core';
import { App, AppInfo } from '@capacitor/app';
import { Preferences } from '@capacitor/preferences';

interface ScanRecord {
  value: string;
  format: string;
  timestamp: string;
}

@Component({
  selector: 'app-device-tools',
  templateUrl: './device-tools.page.html',
  styleUrls: ['./device-tools.page.scss'],
  standalone: true,
  imports: [
    CommonModule, DatePipe,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonButtons, IonBackButton, IonCard, IonCardHeader, IonCardTitle,
    IonMenuButton
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]

})
export class DeviceToolsPage implements OnInit, OnDestroy {
  private readonly historyKey = 'mestps-scan-history';

  readonly isFlashOn = signal(false);
  readonly isFlashAvailable = signal(true);
  readonly isScanning = signal(false);
  readonly scanResult = signal<string | null>(null);
  readonly scanFormat = signal<string | null>(null);
  readonly scanHistory = signal<ScanRecord[]>([]);
  readonly platform = signal(Capacitor.getPlatform());
  readonly isNative = signal(Capacitor.isNativePlatform());
  readonly appInfo = signal<AppInfo | null>(null);
  readonly lastHaptic = signal<string>('');

  constructor(
    private readonly alertCtrl: AlertController,
    private readonly toastCtrl: ToastController
  ) {
    addIcons({
      flashlightOutline, scanOutline, playOutline,
      stopCircleOutline, qrCodeOutline, flashlight,
      barcodeOutline, pulseOutline, copyOutline, openOutline,
      trashOutline, phonePortraitOutline, hardwareChipOutline,
      informationCircleOutline, checkmarkCircle, alertCircleOutline,
      timeOutline, sparklesOutline
    });
  }

  async ngOnInit() {
    await this.loadAppInfo();
    await this.loadHistory();
    await this.checkTorchAvailability();
  }

  ngOnDestroy() {
    this.stopScan();
  }

  private async loadAppInfo() {
    if (!this.isNative()) {
      this.appInfo.set({ name: 'Mestps', id: 'web', build: 'dev', version: 'web' } as AppInfo);
      return;
    }
    try {
      const info = await App.getInfo();
      this.appInfo.set(info);
    } catch {
      this.appInfo.set(null);
    }
  }

  private async loadHistory() {
    try {
      const { value } = await Preferences.get({ key: this.historyKey });
      if (value) {
        this.scanHistory.set(JSON.parse(value) as ScanRecord[]);
      }
    } catch {
      this.scanHistory.set([]);
    }
  }

  private async persistHistory(items: ScanRecord[]) {
    this.scanHistory.set(items);
    await Preferences.set({ key: this.historyKey, value: JSON.stringify(items) });
  }

  private async checkTorchAvailability() {
    if (!this.isNative()) {
      this.isFlashAvailable.set(false);
      return;
    }
    try {
      const result = await Torch.isAvailable();
      this.isFlashAvailable.set(!!result.available);
    } catch {
      this.isFlashAvailable.set(false);
    }
  }

  async toggleFlashlight() {
    if (!this.isNative()) {
      await this.toast('Lampe disponible uniquement sur mobile', 'warning');
      return;
    }
    try {
      await Torch.toggle();
      this.isFlashOn.update((v) => !v);
      await this.vibrateImpact('Light');
    } catch (e) {
      console.error('Torch error', e);
      await this.toast('Lampe indisponible ou permission refusee', 'danger');
    }
  }

  async vibrateImpact(style: 'Light' | 'Medium' | 'Heavy' = 'Medium') {
    try {
      await Haptics.impact({ style: ImpactStyle[style] });
      this.lastHaptic.set(`Impact ${style.toLowerCase()}`);
    } catch (e) {
      console.warn('Haptic not available', e);
    }
  }

  async vibrateNotification(type: 'Success' | 'Warning' | 'Error' = 'Success') {
    try {
      await Haptics.notification({ type: NotificationType[type] });
      this.lastHaptic.set(`Notification ${type.toLowerCase()}`);
    } catch (e) {
      console.warn('Haptic not available', e);
    }
  }

  async vibrateStandard() {
    try {
      await Haptics.vibrate();
      this.lastHaptic.set('Vibration standard');
    } catch (e) {
      console.warn('Haptic not available', e);
    }
  }

  async startScan() {
    if (!this.isNative()) {
      await this.toast('Scanner disponible uniquement sur mobile', 'warning');
      return;
    }

    try {
      const status = await BarcodeScanner.requestPermissions();

      if (status.camera !== 'granted' && status.camera !== 'limited') {
        await this.toast('Permission camera refusee', 'danger');
        return;
      }

      this.isScanning.set(true);
      this.scanResult.set(null);
      this.scanFormat.set(null);

      const result = await BarcodeScanner.scan();

      if (result.barcodes?.length) {
        const first = result.barcodes[0];
        const value = first.displayValue || first.rawValue || '';
        const format = first.format || 'UNKNOWN';
        this.scanResult.set(value);
        this.scanFormat.set(format);

        await this.vibrateNotification('Success');
        await this.addToHistory({ value, format, timestamp: new Date().toISOString() });
      } else {
        await this.toast('Aucun code detecte', 'warning');
      }
    } catch (e) {
      console.error('Scan error', e);
      await this.toast('Echec du scan', 'danger');
    } finally {
      this.isScanning.set(false);
    }
  }

  stopScan() {
    this.isScanning.set(false);
  }

  isUrl(value: string | null): boolean {
    if (!value) return false;
    return /^(https?:\/\/|www\.)/i.test(value);
  }

  async copyResult(value: string | null) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      await this.toast('Copie dans le presse-papier', 'success');
      await this.vibrateImpact('Light');
    } catch {
      await this.toast('Copie impossible', 'danger');
    }
  }

  openResult(value: string | null) {
    if (!value) return;
    const url = value.startsWith('http') ? value : `https://${value}`;
    window.open(url, '_blank', 'noopener');
  }

  private async addToHistory(record: ScanRecord) {
    const next = [record, ...this.scanHistory()].slice(0, 20);
    await this.persistHistory(next);
  }

  async removeHistoryItem(index: number) {
    const next = [...this.scanHistory()];
    next.splice(index, 1);
    await this.persistHistory(next);
  }

  async clearHistory() {
    if (!this.scanHistory().length) return;

    const alert = await this.alertCtrl.create({
      header: 'Effacer l historique',
      message: 'Cette action supprimera tous les scans memorises.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Effacer',
          role: 'destructive',
          handler: async () => {
            await this.persistHistory([]);
          }
        }
      ]
    });
    await alert.present();
  }

  trackByTimestamp(_: number, item: ScanRecord): string {
    return item.timestamp;
  }

  private async toast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}