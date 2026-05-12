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
  IonChip
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  chatbubbleEllipses,
  keyOutline,
  sendOutline,
  sparklesOutline
} from 'ionicons/icons';
import { ChatbotService } from '../services/chatbot.service';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonChip,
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
  ],
  templateUrl: './chatbot.page.html',
  styleUrls: ['./chatbot.page.scss'],
})
export class ChatbotPage {
  private readonly chatbotService = inject(ChatbotService);

  readonly sendOutline = sendOutline;
  readonly keyOutline = keyOutline;
  readonly sparklesOutline = sparklesOutline;
  readonly chatbubbleEllipses = chatbubbleEllipses;

  readonly apiKey = signal(this.chatbotService.getSavedApiKey());
  readonly model = signal('microsoft/DialoGPT-medium');

  readonly recommendedModels = [
    'microsoft/DialoGPT-medium',
    'microsoft/DialoGPT-large',
    'facebook/blenderbot-400M-distill',
    'microsoft/DialoGPT-small'
  ];

  readonly userMessage = signal('');
  readonly chatHistory = signal<ChatMessage[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly status = signal('Prêt à discuter avec ton assistant premium.');

  readonly canSend = computed(
    () =>
      Boolean(this.userMessage().trim()) &&
      Boolean(this.apiKey().trim()) &&
      !this.loading()
  );

  constructor() {
    addIcons({ chatbubbleEllipses, keyOutline, sendOutline, sparklesOutline });
  }

  onApiKeyChange(value: string | number | null | undefined): void {
    const key = String(value ?? '').trim();
    this.apiKey.set(key);
    this.chatbotService.saveApiKey(key);
    this.error.set('');

    if (key) {
      this.status.set('Clé API enregistrée localement avec succès.');
    } else {
      this.status.set('Ajoute une clé API pour activer l’assistant.');
    }
  }

  onModelChange(value: string | number | null | undefined): void {
    const nextModel = String(value ?? '').trim();
    this.model.set(nextModel || 'microsoft/DialoGPT-medium');
  }

  async sendMessage(): Promise<void> {
    const message = this.userMessage().trim();
    const apiKey = this.apiKey().trim();
    const model = this.model().trim() || 'microsoft/DialoGPT-medium';

    if (!message) {
      this.error.set('Ton message ne peut pas être vide.');
      return;
    }

    if (!apiKey) {
      this.error.set('Renseigne ta clé API Hugging Face avant l’envoi.');
      return;
    }

    this.error.set('');
    this.loading.set(true);
    this.status.set('Connexion au modèle Hugging Face en cours...');

    const messageEntry: ChatMessage = { role: 'user', content: message };
    const nextHistory = [...this.chatHistory(), messageEntry];
    this.chatHistory.set(nextHistory);
    this.userMessage.set('');

    try {
      const assistantReply =
        (await this.chatbotService
          .sendMessage({ apiKey, model, messages: nextHistory })
          .toPromise()) ?? '';

      if (!assistantReply.trim()) {
        throw new Error('Réponse vide reçue depuis Hugging Face.');
      }

      this.chatHistory.update((history) => [
        ...history,
        { role: 'assistant', content: assistantReply }
      ]);

      this.status.set('Réponse reçue. Tu peux continuer la conversation.');
    } catch (err) {
      console.error(err);
      this.error.set(
        'Impossible de joindre Hugging Face. Vérifie la clé API, le modèle ou la connexion réseau.'
      );
      this.status.set('Une erreur est survenue pendant la requête.');
    } finally {
      this.loading.set(false);
    }
  }

  clearChat(): void {
    this.chatHistory.set([]);
    this.userMessage.set('');
    this.error.set('');
    this.status.set('Conversation réinitialisée. Prêt pour un nouvel échange.');
  }
}
