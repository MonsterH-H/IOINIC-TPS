import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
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
  IonInput,
  IonItem,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  IonModal,
  IonMenuButton,
} from '@ionic/angular/standalone';
import { BarcodeScanner, BarcodeFormat } from '@capacitor-mlkit/barcode-scanning';
import { addIcons } from 'ionicons';
import {
  cameraOutline,
  documentTextOutline,
  downloadOutline,
  eyeOutline,
  filmOutline,
  keyOutline,
  printOutline,
  qrCodeOutline,
  receiptOutline,
  scanOutline,
  sparklesOutline,
} from 'ionicons/icons';

import { ScanAiService } from '../services/scan-ai.service';

type ScanKind = 'facture' | 'objet';
type MediaKind = 'image' | 'video';

@Component({
  selector: 'app-scan',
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
    IonChip,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonSegment,
    IonSegmentButton,
    IonSpinner,
    IonTextarea,
    IonTitle,
    IonToolbar,
    IonMenuButton,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './scan.page.html',
  styleUrls: ['./scan.page.scss'],
})
export class ScanPage implements OnInit {
  private readonly scanAiService = inject(ScanAiService);
  private readonly route = inject(ActivatedRoute);

  readonly apiKey = signal(this.scanAiService.getSavedApiKey());
  readonly mediaKind = signal<MediaKind>('image');
  readonly scanKind = signal<ScanKind>('facture');
  readonly extraInstructions = signal('');
  readonly selectedFile = signal<File | null>(null);
  readonly previewUrl = signal('');
  readonly loading = signal(false);
  readonly loadingStep = signal('Pret');
  readonly error = signal('');
  readonly ocrText = signal('');
  readonly generatedDocument = signal('');
  readonly lastModels = signal<{ ocr: string; generation: string } | null>(null);
  readonly isScanning = signal(false);

  readonly canAnalyze = computed(
    () => Boolean(this.apiKey().trim()) && Boolean(this.selectedFile()) && !this.loading(),
  );

  constructor() {
    addIcons({
      cameraOutline,
      documentTextOutline,
      downloadOutline,
      eyeOutline,
      filmOutline,
      keyOutline,
      printOutline,
      qrCodeOutline,
      receiptOutline,
      scanOutline,
      sparklesOutline,
    });
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['mode'] === 'qr') {
        setTimeout(() => this.scanQrCode(), 500);
      }
    });
  }

  async scanQrCode(): Promise<void> {
    try {
      const isSupported = await BarcodeScanner.isSupported();
      if (!isSupported.supported) {
        this.error.set('Le scanner n est pas supporte sur ce peripherique.');
        return;
      }

      const { camera } = await BarcodeScanner.requestPermissions();
      if (camera !== 'granted' && camera !== 'limited') {
        this.error.set('Permission camera refusee.');
        return;
      }

      this.isScanning.set(true);
      document.body.classList.add('barcode-scanner-active');

      const { barcodes } = await BarcodeScanner.scan({
        formats: [BarcodeFormat.QrCode],
      });

      this.stopScan();

      if (barcodes.length > 0) {
        const val = barcodes[0].rawValue;
        this.ocrText.set(`[QR Code] Contenu extrait :\n${val}`);
        this.generatedDocument.set(`L application a detecte un QR Code contenant : ${val}. Vous pouvez copier ou exporter ce resultat.`);
      }
    } catch (e: any) {
      this.stopScan();
      this.error.set('Echec du scan QR: ' + (e.message || 'Erreur inconnue'));
    }
  }

  stopScan(): void {
    this.isScanning.set(false);
    document.body.classList.remove('barcode-scanner-active');
    BarcodeScanner.stopScan();
  }

  onApiKeyChange(value: string | number | null | undefined): void {
    const key = String(value ?? '');
    this.apiKey.set(key);
    this.scanAiService.saveApiKey(key);
  }

  onKindChange(value: string | number | null | undefined): void {
    this.scanKind.set((value === 'objet' ? 'objet' : 'facture') as ScanKind);
  }

  onMediaKindChange(value: string | number | null | undefined): void {
    this.mediaKind.set((value === 'video' ? 'video' : 'image') as MediaKind);
    this.selectedFile.set(null);
    this.previewUrl.set('');
    this.error.set('');
    this.ocrText.set('');
    this.generatedDocument.set('');
    this.lastModels.set(null);
  }

  onExtraInstructionsChange(value: string | number | null | undefined): void {
    this.extraInstructions.set(String(value ?? ''));
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0] ?? null;

    this.error.set('');
    this.ocrText.set('');
    this.generatedDocument.set('');
    this.lastModels.set(null);
    this.selectedFile.set(file);

    if (!file) {
      this.previewUrl.set('');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => this.previewUrl.set(String(reader.result ?? ''));
    reader.onerror = () =>
      this.error.set(
        this.mediaKind() === 'video'
          ? 'Impossible de preparer l apercu de la video.'
          : 'Impossible de preparer l apercu de l image.',
      );
    reader.readAsDataURL(file);
  }

  exportPdf(): void {
    if (!this.generatedDocument().trim() && !this.ocrText().trim()) {
      this.error.set('Lance une analyse avant d exporter le resultat en PDF.');
      return;
    }

    const file = this.selectedFile();
    const previewBlock =
      this.mediaKind() === 'image' && this.previewUrl()
        ? `<img src="${this.previewUrl()}" alt="Apercu" style="max-width:100%; border-radius:12px; margin-top:12px;" />`
        : this.mediaKind() === 'video'
          ? '<p><strong>Source:</strong> video capturee ou importee. Le PDF contient le compte rendu textuel.</p>'
          : '';

    const popup = window.open('', '_blank', 'width=960,height=720');
    if (!popup) {
      this.error.set('Impossible d ouvrir la fenetre d impression. Autorise les popups puis reessaie.');
      return;
    }

    const escape = (value: string) =>
      value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    popup.document.write(`
      <html>
        <head>
          <title>export-scan-tp</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 32px; color: #0f172a; }
            h1, h2 { margin-bottom: 8px; }
            .meta { margin-bottom: 24px; color: #475569; }
            .card { border: 1px solid #dbeafe; border-radius: 16px; padding: 18px; margin-bottom: 18px; }
            pre, .text { white-space: pre-wrap; line-height: 1.6; word-break: break-word; }
          </style>
        </head>
        <body>
          <h1>Compte rendu TP scan intelligent</h1>
          <div class="meta">
            Support: ${escape(this.mediaKind())} | Type: ${escape(this.scanKind())} | Fichier: ${escape(file?.name ?? 'Aucun')}
          </div>
          <div class="card">
            <h2>Source</h2>
            ${previewBlock}
          </div>
          <div class="card">
            <h2>Observations extraites</h2>
            <pre>${escape(this.ocrText() || 'Aucune observation disponible.')}</pre>
          </div>
          <div class="card">
            <h2>Document genere</h2>
            <div class="text">${escape(this.generatedDocument() || 'Aucun document genere.')}</div>
          </div>
        </body>
      </html>
    `);
    popup.document.close();
    popup.focus();
    popup.print();
  }

  analyze(): void {
    const file = this.selectedFile();
    const apiKey = this.apiKey().trim();

    if (!file || !apiKey) {
      this.error.set(
        this.mediaKind() === 'video'
          ? 'Ajoute une video et une cle API Hugging Face avant de lancer l analyse.'
          : 'Ajoute une image et une cle API Hugging Face avant de lancer le scan.',
      );
      return;
    }

    this.loading.set(true);
    this.loadingStep.set(this.mediaKind() === 'video' ? 'Extraction des frames' : 'OCR en cours');
    this.error.set('');
    this.ocrText.set('');
    this.generatedDocument.set('');

    const analysis$ =
      this.mediaKind() === 'video'
        ? this.scanAiService.analyzeVideo({
          apiKey,
          file,
          kind: this.scanKind(),
          extraInstructions: this.extraInstructions(),
        })
        : this.scanAiService.analyzeImage({
          apiKey,
          file,
          kind: this.scanKind(),
          extraInstructions: this.extraInstructions(),
        });

    analysis$.subscribe({
      next: (result) => {
        this.ocrText.set(
          result.ocrText ||
          (this.mediaKind() === 'video'
            ? 'Aucune observation exploitable detectee.'
            : 'Aucun texte OCR exploitable detecte.'),
        );
        this.generatedDocument.set(result.generatedDocument || 'Aucune redaction retournee par le modele.');
        this.lastModels.set({
          ocr: result.ocrModel,
          generation: result.generationModel,
        });
        this.loading.set(false);
        this.loadingStep.set('Analyse terminee');
      },
      error: (err) => {
        const message =
          err?.error?.message ||
          err?.message ||
          (this.mediaKind() === 'video'
            ? 'L appel Hugging Face a echoue. Verifie la cle API, le reseau et le format de la video.'
            : 'L appel Hugging Face a echoue. Verifie la cle API, le reseau et le format de l image.');

        this.error.set(message);
        this.loading.set(false);
        this.loadingStep.set('Echec');
      },
    });
  }
}
