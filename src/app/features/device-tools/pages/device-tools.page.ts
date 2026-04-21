import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
  IonBackButton, IonCard, IonCardHeader, IonCardTitle,
  IonCardContent, IonButton, IonIcon, IonLabel, IonList,
  IonItem, IonToggle, IonRange
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  flashlightOutline, scanOutline, playOutline,
  stopCircleOutline, qrCodeOutline, flashlight,
  barcodeOutline, pulseOutline
} from 'ionicons/icons';
import { Torch } from '@capawesome/capacitor-torch';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

@Component({
  selector: 'app-device-tools',
  templateUrl: './device-tools.page.html',
  styleUrls: ['./device-tools.page.scss'],
  standalone: true,
  imports: [
    CommonModule, IonHeader, IonToolbar, IonTitle, IonContent,
    IonButtons, IonBackButton, IonCard, IonCardHeader, IonCardTitle,
    IonCardContent, IonButton, IonIcon, IonLabel, IonList,
    IonItem, IonRange
  ]
})
export class DeviceToolsPage implements OnDestroy {
  isFlashOn = false;
  isScanning = false;
  scanResult: string | null = null;

  constructor() {
    addIcons({
      flashlightOutline, scanOutline, playOutline,
      stopCircleOutline, qrCodeOutline, flashlight,
      barcodeOutline
    });
  }

  ngOnDestroy() {
    this.stopScan();
  }

  // --- FLASHLIGHT ---
  async toggleFlashlight() {
    try {
      await Torch.toggle();
      this.isFlashOn = !this.isFlashOn;
    } catch (e) {
      console.error('Torch error', e);
      alert('Torch not available or permission denied');
    }
  }

  // --- HAPTICS (VIBRATION) ---
  async vibrateImpact(style: 'LIGHT' | 'MEDIUM' | 'HEAVY' = 'MEDIUM') {
    await Haptics.impact({
      style: ImpactStyle[style as keyof typeof ImpactStyle]
    });
  }

  async vibrateNotification(type: 'SUCCESS' | 'WARNING' | 'ERROR' = 'SUCCESS') {
    await Haptics.notification({
      type: NotificationType[type as keyof typeof NotificationType]
    });
  }

  async vibrateVibrate() {
    await Haptics.vibrate();
  }

  // --- QR CODE SCANNER ---
  async startScan() {
    try {
      const status = await BarcodeScanner.requestPermissions();

      if (status.camera === 'granted' || status.camera === 'limited') {
        this.isScanning = true;
        this.scanResult = null;

        const result = await BarcodeScanner.scan();

        if (result.barcodes && result.barcodes.length > 0) {
          this.scanResult = result.barcodes[0].displayValue;
        }
        this.isScanning = false;
      } else {
        alert('Camera permission denied');
      }
    } catch (e) {
      console.error('Scan error', e);
      this.isScanning = false;
    }
  }

  stopScan() {
    this.isScanning = false;
  }
}
