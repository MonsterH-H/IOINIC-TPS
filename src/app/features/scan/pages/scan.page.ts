import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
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
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  cameraOutline,
  documentTextOutline,
  eyeOutline,
  keyOutline,
  receiptOutline,
  scanOutline,
  sparklesOutline,
} from 'ionicons/icons';

import { ScanAiService } from '../services/scan-ai.service';

type ScanKind = 'facture' | 'objet';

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
  ],
  templateUrl: './scan.page.html',
  styleUrls: ['./scan.page.scss'],
})
export class ScanPage {
  private readonly scanAiService = inject(ScanAiService);

  readonly apiKey = signal(this.scanAiService.getSavedApiKey());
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

  readonly canAnalyze = computed(
    () => Boolean(this.apiKey().trim()) && Boolean(this.selectedFile()) && !this.loading(),
  );

  constructor() {
    addIcons({
      cameraOutline,
      documentTextOutline,
      eyeOutline,
      keyOutline,
      receiptOutline,
      scanOutline,
      sparklesOutline,
    });
  }

  onApiKeyChange(value: string | number | null | undefined): void {
    const key = String(value ?? '');
    this.apiKey.set(key);
    this.scanAiService.saveApiKey(key);
  }

  onKindChange(value: string | number | null | undefined): void {
    this.scanKind.set((value === 'objet' ? 'objet' : 'facture') as ScanKind);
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
    reader.onerror = () => this.error.set('Impossible de preparer l apercu de l image.');
    reader.readAsDataURL(file);
  }

  analyze(): void {
    const file = this.selectedFile();
    const apiKey = this.apiKey().trim();

    if (!file || !apiKey) {
      this.error.set('Ajoute une image et une cle API Mistral avant de lancer le scan.');
      return;
    }

    this.loading.set(true);
    this.loadingStep.set('OCR en cours');
    this.error.set('');
    this.ocrText.set('');
    this.generatedDocument.set('');

    this.scanAiService
      .analyzeImage({
        apiKey,
        file,
        kind: this.scanKind(),
        extraInstructions: this.extraInstructions(),
      })
      .subscribe({
        next: (result) => {
          this.ocrText.set(result.ocrText || 'Aucun texte OCR exploitable detecte.');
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
            'L appel Mistral a echoue. Verifie la cle API, le reseau et le format de l image.';

          this.error.set(message);
          this.loading.set(false);
          this.loadingStep.set('Echec');
        },
      });
  }
}
