import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

type ChatRole = 'user' | 'assistant' | 'system';

interface HuggingFaceChatResponse {
  choices?: Array<{
    message?: {
      content?: string | Array<{ type?: string; text?: string }>;
    };
  }>;
}

interface ChatMessage {
  role: ChatRole;
  content: string;
}

@Injectable({
  providedIn: 'root',
})
export class ChatbotService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://router.huggingface.co/v1/chat/completions';
  private readonly storageKey = 'mestps-hf-chat-api-key';
  private readonly defaultModel = 'microsoft/DialoGPT-medium';

  getSavedApiKey(): string {
    return localStorage.getItem(this.storageKey) ?? '';
  }

  saveApiKey(apiKey: string): void {
    localStorage.setItem(this.storageKey, apiKey.trim());
  }

  sendMessage(input: { apiKey: string; model: string; messages: ChatMessage[] }): Observable<string> {
    const model = input.model.trim() || this.defaultModel;
    const messages = [
      {
        role: 'system' as const,
        content:
          'Tu es un assistant premium en francais. Reponds avec precision, clarté et convivialite, puis propose toujours une action utile.',
      },
      ...input.messages.map((message) => ({ role: message.role, content: message.content })),
    ];

    return this.http
      .post<HuggingFaceChatResponse>(
        this.apiUrl,
        {
          model,
          messages,
          temperature: 0.2,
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
}
