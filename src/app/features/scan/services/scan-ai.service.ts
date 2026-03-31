import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, from, map, Observable, switchMap } from 'rxjs';

type ScanKind = 'facture' | 'objet';
type MediaKind = 'image' | 'video';

interface HuggingFaceChatResponse {
  choices?: Array<{
    message?: {
      content?: string | Array<{ type?: string; text?: string }>;
    };
  }>;
}

export interface ScanAnalysisResult {
  ocrText: string;
  generatedDocument: string;
  ocrModel: string;
  generationModel: string;
}

@Injectable({
  providedIn: 'root',
})
export class ScanAiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://router.huggingface.co/v1/chat/completions';
  private readonly storageKey = 'mestps-hf-api-key';
  private readonly visionModel = 'Qwen/Qwen2.5-VL-72B-Instruct:fastest';

  getSavedApiKey(): string {
    return localStorage.getItem(this.storageKey) ?? '';
  }

  saveApiKey(apiKey: string): void {
    localStorage.setItem(this.storageKey, apiKey.trim());
  }

  analyzeImage(input: {
    apiKey: string;
    file: File;
    kind: ScanKind;
    extraInstructions: string;
  }): Observable<ScanAnalysisResult> {
    return from(this.fileToDataUrl(input.file)).pipe(
      switchMap((imageUrl) =>
        this.describeVisual({
          apiKey: input.apiKey,
          imageUrl,
          kind: input.kind,
          mediaKind: 'image',
          timestampLabel: null,
        }).pipe(
          switchMap((visualDescription) =>
            this.generateDocument({
              apiKey: input.apiKey,
              mediaKind: 'image',
              imageUrl,
              ocrText: visualDescription,
              kind: input.kind,
              extraInstructions: input.extraInstructions,
            }).pipe(
              map((generatedDocument) => ({
                ocrText: visualDescription || 'Aucune observation exploitable detectee.',
                generatedDocument,
                ocrModel: this.visionModel,
                generationModel: this.visionModel,
              })),
            ),
          ),
        ),
      ),
    );
  }

  analyzeVideo(input: {
    apiKey: string;
    file: File;
    kind: ScanKind;
    extraInstructions: string;
  }): Observable<ScanAnalysisResult> {
    return from(this.extractVideoFrames(input.file)).pipe(
      switchMap((frames) => {
        if (!frames.length) {
          throw new Error('Impossible d extraire des images de la video selectionnee.');
        }

        return forkJoin(
          frames.map((frame) =>
            this.describeVisual({
              apiKey: input.apiKey,
              imageUrl: frame.dataUrl,
              kind: input.kind,
              mediaKind: 'video',
              timestampLabel: frame.label,
            }),
          ),
        ).pipe(
          switchMap((descriptions) =>
            this.generateDocument({
              apiKey: input.apiKey,
              mediaKind: 'video',
              imageUrl: frames[0]?.dataUrl ?? '',
              ocrText: descriptions
                .map((description, index) => `Frame ${frames[index]?.label ?? index + 1}\n${description}`)
                .join('\n\n'),
              kind: input.kind,
              extraInstructions: input.extraInstructions,
              frameLabels: frames.map((frame) => frame.label),
            }).pipe(
              map((generatedDocument) => ({
                ocrText: descriptions
                  .map((description, index) => `[${frames[index]?.label ?? index + 1}] ${description}`)
                  .join('\n\n'),
                generatedDocument,
                ocrModel: this.visionModel,
                generationModel: this.visionModel,
              })),
            ),
          ),
        );
      }),
    );
  }

  private describeVisual(input: {
    apiKey: string;
    imageUrl: string;
    kind: ScanKind;
    mediaKind: MediaKind;
    timestampLabel: string | null;
  }): Observable<string> {
    const prompt =
      input.kind === 'facture'
        ? [
            input.mediaKind === 'video' && input.timestampLabel
              ? `Observe cette frame de video au moment ${input.timestampLabel}.`
              : 'Observe cette image de facture ou document.',
            'Extrais de facon concrete les textes visibles, montants, dates, entreprise, lignes de produit et tout element administratif utile.',
            'Si certaines zones sont floues ou illisibles, indique-le clairement.',
            'Rends la sortie en francais sous forme d observations factuelles.',
          ].join('\n')
        : [
            input.mediaKind === 'video' && input.timestampLabel
              ? `Observe cette frame de video au moment ${input.timestampLabel}.`
              : 'Observe cette image d objet ou de scene.',
            'Decris de facon concrete les objets, personnes, actions, changements visuels, textes visibles et contexte.',
            'Si un element est incertain, formule-le avec prudence.',
            'Rends la sortie en francais sous forme d observations factuelles.',
          ].join('\n');

    return this.runVisionChat({
      apiKey: input.apiKey,
      imageUrl: input.imageUrl,
      prompt,
      systemPrompt:
        'Tu es un assistant d analyse visuelle. Tu produis une description precise, exploitable et concise en francais.',
      temperature: 0.1,
    });
  }

  private generateDocument(input: {
    apiKey: string;
    mediaKind: MediaKind;
    imageUrl: string;
    ocrText: string;
    kind: ScanKind;
    extraInstructions: string;
    frameLabels?: string[];
  }): Observable<string> {
    const prompt =
      input.mediaKind === 'video'
        ? input.kind === 'facture'
          ? [
              'Analyse cette video de facture ou document capture en plusieurs frames.',
              'Base-toi sur les observations extraites pour rediger un compte rendu concret et reel.',
              'Structure obligatoire:',
              '1. Objectif du TP',
              '2. Deroulement de la capture video',
              '3. Informations detectees dans le document',
              '4. Qualite de lecture et limites',
              '5. Resultat final exploitable',
              '6. Conclusion',
              'Si une information n est pas certaine, indique "a confirmer".',
            ].join('\n')
          : [
              'Analyse cette video d objet ou de scene capturee en plusieurs frames.',
              'Base-toi sur les observations extraites pour rediger un compte rendu concret et reel.',
              'Structure obligatoire:',
              '1. Objectif du TP',
              '2. Deroulement de la capture video',
              '3. Observations principales sur la sequence',
              '4. Evolution ou actions visibles',
              '5. Resultat final exploitable',
              '6. Conclusion',
              'Si un point est incertain, signale-le clairement.',
            ].join('\n')
        : input.kind === 'facture'
          ? [
              'Analyse cette image de facture ou document.',
              'Redige un document clair et concret en francais avec les sections suivantes:',
              '1. Objectif du TP',
              '2. Resume du document',
              '3. Informations extraites',
              '4. Donnees a confirmer ou limites',
              '5. Resultat final exploitable',
              '6. Conclusion',
            ].join('\n')
          : [
              'Analyse cette image d objet ou de scene.',
              'Redige une fiche concrete de TP en francais avec les sections suivantes:',
              '1. Objectif du TP',
              '2. Resume visuel',
              '3. Elements observes',
              '4. Usage ou interpretation probable',
              '5. Resultat final exploitable',
              '6. Conclusion',
            ].join('\n');

    const extraBlock = input.extraInstructions.trim()
      ? `\nContraintes supplementaires demandees par l utilisateur:\n${input.extraInstructions.trim()}`
      : '';

    const frameBlock =
      input.mediaKind === 'video' && input.frameLabels?.length
        ? `\nMoments de la video analyses:\n${input.frameLabels.map((label) => `- ${label}`).join('\n')}`
        : '';

    const analysisBlock = input.ocrText.trim()
      ? input.mediaKind === 'video'
        ? `\nObservations extraites des frames:\n${input.ocrText.trim()}`
        : `\nObservations extraites de l image:\n${input.ocrText.trim()}`
      : '\nObservations extraites:\nAucune observation exploitable detectee.';

    return this.runVisionChat({
      apiKey: input.apiKey,
      imageUrl: input.imageUrl,
      prompt: `${prompt}${extraBlock}${frameBlock}${analysisBlock}`,
      systemPrompt:
        'Tu es un assistant de redaction documentaire. Tu produis une sortie propre, structuree, concrete et en francais.',
      temperature: 0.2,
    });
  }

  private runVisionChat(input: {
    apiKey: string;
    imageUrl: string;
    prompt: string;
    systemPrompt: string;
    temperature: number;
  }): Observable<string> {
    return this.http
      .post<HuggingFaceChatResponse>(
        this.apiUrl,
        {
          model: this.visionModel,
          messages: [
            {
              role: 'system',
              content: input.systemPrompt,
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: input.prompt,
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: input.imageUrl,
                  },
                },
              ],
            },
          ],
          temperature: input.temperature,
        },
        {
          headers: this.buildHeaders(input.apiKey),
        },
      )
      .pipe(map((response) => this.extractMessageContent(response)));
  }

  private extractMessageContent(response: HuggingFaceChatResponse): string {
    const content = response.choices?.[0]?.message?.content;

    if (typeof content === 'string') {
      return content.trim();
    }

    if (Array.isArray(content)) {
      return content
        .map((chunk) => chunk.text?.trim())
        .filter((chunk): chunk is string => Boolean(chunk))
        .join('\n')
        .trim();
    }

    return '';
  }

  private buildHeaders(apiKey: string): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${apiKey.trim()}`,
      'Content-Type': 'application/json',
    });
  }

  private fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Impossible de lire le fichier selectionne.'));
      reader.readAsDataURL(file);
    });
  }

  private async extractVideoFrames(
    file: File,
  ): Promise<Array<{ dataUrl: string; label: string }>> {
    const objectUrl = URL.createObjectURL(file);

    try {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.muted = true;
      video.playsInline = true;
      video.src = objectUrl;

      await this.waitForVideo(video);

      const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
      const timestamps = this.computeFrameTimestamps(duration);
      const frames: Array<{ dataUrl: string; label: string }> = [];

      for (const timestamp of timestamps) {
        const frame = await this.captureFrame(video, timestamp);
        frames.push(frame);
      }

      return frames;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  private waitForVideo(video: HTMLVideoElement): Promise<void> {
    return new Promise((resolve, reject) => {
      const onLoaded = () => {
        cleanup();
        resolve();
      };
      const onError = () => {
        cleanup();
        reject(new Error('Impossible de charger la video selectionnee.'));
      };
      const cleanup = () => {
        video.removeEventListener('loadedmetadata', onLoaded);
        video.removeEventListener('error', onError);
      };

      video.addEventListener('loadedmetadata', onLoaded, { once: true });
      video.addEventListener('error', onError, { once: true });
    });
  }

  private computeFrameTimestamps(duration: number): number[] {
    if (duration <= 0.5) {
      return [0];
    }

    const checkpoints = [0.15, 0.4, 0.65, 0.9]
      .map((ratio) => Number((duration * ratio).toFixed(2)))
      .filter((value, index, values) => value >= 0 && values.indexOf(value) === index);

    return checkpoints.length ? checkpoints : [0];
  }

  private captureFrame(
    video: HTMLVideoElement,
    timestamp: number,
  ): Promise<{ dataUrl: string; label: string }> {
    return new Promise((resolve, reject) => {
      const safeTimestamp = Math.max(0, timestamp);
      const label = this.formatSeconds(safeTimestamp);

      const onSeeked = () => {
        cleanup();

        const width = video.videoWidth || 1280;
        const height = video.videoHeight || 720;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('Impossible de preparer la capture de frame.'));
          return;
        }

        context.drawImage(video, 0, 0, width, height);
        resolve({
          dataUrl: canvas.toDataURL('image/jpeg', 0.88),
          label,
        });
      };

      const onError = () => {
        cleanup();
        reject(new Error('Impossible d extraire une frame de la video.'));
      };

      const cleanup = () => {
        video.removeEventListener('seeked', onSeeked);
        video.removeEventListener('error', onError);
      };

      video.addEventListener('seeked', onSeeked, { once: true });
      video.addEventListener('error', onError, { once: true });
      video.currentTime = safeTimestamp;
    });
  }

  private formatSeconds(value: number): string {
    const minutes = Math.floor(value / 60);
    const seconds = Math.floor(value % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
}
