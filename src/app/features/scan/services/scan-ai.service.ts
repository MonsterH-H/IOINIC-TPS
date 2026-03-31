import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { from, map, Observable, switchMap } from 'rxjs';

type ScanKind = 'facture' | 'objet';

interface MistralOcrResponse {
  model: string;
  pages?: Array<{
    index: number;
    markdown: string;
  }>;
}

interface MistralChatResponse {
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
  private readonly apiUrl = 'https://api.mistral.ai/v1';
  private readonly storageKey = 'mestps-mistral-api-key';
  private readonly visionModel = 'mistral-small-latest';
  private readonly ocrModel = 'mistral-ocr-latest';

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
        this.runOcr(input.apiKey, imageUrl).pipe(
          switchMap((ocrResponse) => {
            const ocrText = (ocrResponse.pages ?? [])
              .map((page) => page.markdown?.trim())
              .filter((page): page is string => Boolean(page))
              .join('\n\n');

            return this.generateDocument({
              apiKey: input.apiKey,
              imageUrl,
              ocrText,
              kind: input.kind,
              extraInstructions: input.extraInstructions,
            }).pipe(
              map((generatedDocument) => ({
                ocrText,
                generatedDocument,
                ocrModel: ocrResponse.model || this.ocrModel,
                generationModel: this.visionModel,
              })),
            );
          }),
        ),
      ),
    );
  }

  private runOcr(apiKey: string, imageUrl: string): Observable<MistralOcrResponse> {
    return this.http.post<MistralOcrResponse>(
      `${this.apiUrl}/ocr`,
      {
        model: this.ocrModel,
        document: {
          type: 'image_url',
          image_url: imageUrl,
        },
      },
      {
        headers: this.buildHeaders(apiKey),
      },
    );
  }

  private generateDocument(input: {
    apiKey: string;
    imageUrl: string;
    ocrText: string;
    kind: ScanKind;
    extraInstructions: string;
  }): Observable<string> {
    const prompt =
      input.kind === 'facture'
        ? [
            'Analyse cette photo de facture et le texte OCR associe.',
            'Redige en francais un document clair avec les sections suivantes:',
            '1. Titre du document',
            '2. Resume global',
            '3. Informations extraites (societe, date, montant, taxes, produits ou lignes si visibles)',
            '4. Points de vigilance ou donnees manquantes',
            '5. Version reformulee propre pour un compte rendu ou archivage',
            'Si une information n est pas certaine, indique "a confirmer".',
          ].join('\n')
        : [
            'Analyse cette photo d objet et le texte OCR eventuel associe.',
            'Redige en francais une fiche descriptive exploitable en TP avec les sections suivantes:',
            '1. Nom probable de l objet',
            '2. Description generale',
            '3. Elements visibles et caracteristiques',
            '4. Usage probable ou contexte d utilisation',
            '5. Description finale bien redigee en un paragraphe',
            'Si l image ne permet pas d etre certain, utilise des formulations prudentes.',
          ].join('\n');

    const extraBlock = input.extraInstructions.trim()
      ? `\nContraintes supplementaires demandees par l utilisateur:\n${input.extraInstructions.trim()}`
      : '';

    const ocrBlock = input.ocrText.trim()
      ? `\nTexte OCR extrait:\n${input.ocrText.trim()}`
      : '\nTexte OCR extrait:\nAucun texte exploitable detecte.';

    return this.http
      .post<MistralChatResponse>(
        `${this.apiUrl}/chat/completions`,
        {
          model: this.visionModel,
          temperature: 0.2,
          messages: [
            {
              role: 'system',
              content:
                'Tu es un assistant de redaction documentaire. Tu produis une sortie propre, concise, structuree et en francais.',
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: `${prompt}${extraBlock}${ocrBlock}`,
                },
                {
                  type: 'image_url',
                  image_url: input.imageUrl,
                },
              ],
            },
          ],
        },
        {
          headers: this.buildHeaders(input.apiKey),
        },
      )
      .pipe(map((response) => this.extractMessageContent(response)));
  }

  private extractMessageContent(response: MistralChatResponse): string {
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
}
