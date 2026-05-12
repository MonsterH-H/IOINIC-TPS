import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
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
  IonTextarea,
  IonTitle,
  IonToolbar,
  IonText,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { clipboardOutline, copyOutline, documentTextOutline, trashOutline } from 'ionicons/icons';

@Component({
  selector: 'app-clipboard',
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
    IonItem,
    IonLabel,
    IonMenuButton,
    IonTextarea,
    IonTitle,
    IonToolbar,
    IonText,
  ],
  templateUrl: './clipboard.page.html',
  styleUrls: ['./clipboard.page.scss'],
})
export class ClipboardPage {
  readonly copyOutline = copyOutline;
  readonly documentTextOutline = documentTextOutline;
  readonly trashOutline = trashOutline;

  readonly clipboardText = signal('');
  readonly clipboardPreview = signal('');
  readonly status = signal('Utilise Copier ou Coller pour manipuler le presse-papiers.');
  readonly error = signal('');

  readonly canCopy = computed(() => Boolean(this.clipboardText().trim()));

  constructor() {
    addIcons({ clipboardOutline, copyOutline, documentTextOutline, trashOutline });
  }

  async copyText(): Promise<void> {
    const value = this.clipboardText().trim();
    if (!value) {
      this.error.set('Aucun texte a copier.');
      return;
    }

    this.error.set('');
    try {
      await this.writeToClipboard(value);
      this.status.set('Texte copié dans le presse-papiers.');
    } catch (err) {
      console.error(err);
      this.error.set('Echec de la copie. Vérifie les permissions du navigateur.');
    }
  }

  async pasteText(): Promise<void> {
    try {
      const text = await this.readFromClipboard();
      this.clipboardPreview.set(text || 'Le presse-papiers est vide ou non disponible.');
      this.status.set('Texte collé depuis le presse-papiers.');
      this.error.set('');
    } catch (err) {
      console.error(err);
      this.error.set('Impossible de lire le presse-papiers. Vérifie les permissions.');
    }
  }

  clearAll(): void {
    this.clipboardText.set('');
    this.clipboardPreview.set('');
    this.error.set('');
    this.status.set('Formulaire réinitialisé.');
  }

  private async writeToClipboard(text: string): Promise<void> {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }

    this.fallbackClipboardCopy(text);
  }

  private async readFromClipboard(): Promise<string> {
    if (navigator.clipboard && navigator.clipboard.readText) {
      return await navigator.clipboard.readText();
    }

    throw new Error('Presse-papiers non supporté.');
  }

  private fallbackClipboardCopy(text: string): void {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}
