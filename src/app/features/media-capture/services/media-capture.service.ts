import { Injectable } from '@angular/core';

export type StoredMediaKind = 'image' | 'video';

export interface StoredMediaItem {
  id: string;
  kind: StoredMediaKind;
  name: string;
  mimeType: string;
  previewUrl: string;
  createdAt: string;
  sizeLabel: string;
}

@Injectable({
  providedIn: 'root',
})
export class MediaCaptureService {
  private readonly storageKey = 'mestps-media-gallery';

  getAll(): StoredMediaItem[] {
    return this.readItems().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async saveFile(file: File): Promise<StoredMediaItem> {
    const previewUrl = await this.fileToDataUrl(file);
    const item: StoredMediaItem = {
      id: this.generateId(),
      kind: file.type.startsWith('video/') ? 'video' : 'image',
      name: file.name,
      mimeType: file.type || 'application/octet-stream',
      previewUrl,
      createdAt: new Date().toISOString(),
      sizeLabel: this.formatBytes(file.size),
    };

    const items = [item, ...this.readItems()];
    localStorage.setItem(this.storageKey, JSON.stringify(items));
    return item;
  }

  remove(id: string): StoredMediaItem[] {
    const items = this.readItems().filter((item) => item.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(items));
    return items;
  }

  private readItems(): StoredMediaItem[] {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) {
        return [];
      }

      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as StoredMediaItem[]) : [];
    } catch {
      return [];
    }
  }

  private fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Impossible de lire le media selectionne.'));
      reader.readAsDataURL(file);
    });
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  private formatBytes(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} o`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} Ko`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
  }
}
