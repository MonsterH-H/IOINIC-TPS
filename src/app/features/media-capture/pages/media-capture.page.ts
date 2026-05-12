import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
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
  IonMenuButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  cameraOutline,
  filmOutline,
  folderOpenOutline,
  imagesOutline,
  trashOutline,
  videocamOutline,
} from 'ionicons/icons';

import {
  MediaCaptureService,
  StoredMediaItem,
} from '../services/media-capture.service';

@Component({
  selector: 'app-media-capture',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    IonBackButton,
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonContent,
    IonHeader,
    IonIcon,
    IonMenuButton,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './media-capture.page.html',
  styleUrls: ['./media-capture.page.scss'],
})
export class MediaCapturePage {
  private readonly mediaCaptureService = inject(MediaCaptureService);

  readonly items = signal<StoredMediaItem[]>(this.mediaCaptureService.getAll());
  readonly saving = signal(false);
  readonly error = signal('');

  constructor() {
    addIcons({
      cameraOutline,
      filmOutline,
      folderOpenOutline,
      imagesOutline,
      trashOutline,
      videocamOutline,
    });
  }

  async onFilesSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement | null;
    const files = Array.from(input?.files ?? []);

    if (!files.length) {
      return;
    }

    this.saving.set(true);
    this.error.set('');

    try {
      for (const file of files) {
        await this.mediaCaptureService.saveFile(file);
      }

      this.items.set(this.mediaCaptureService.getAll());
      if (input) {
        input.value = '';
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Impossible d enregistrer les medias selectionnes.';
      this.error.set(message);
    } finally {
      this.saving.set(false);
    }
  }

  removeItem(id: string): void {
    this.items.set(this.mediaCaptureService.remove(id));
  }

  trackById(_: number, item: StoredMediaItem): string {
    return item.id;
  }
}
