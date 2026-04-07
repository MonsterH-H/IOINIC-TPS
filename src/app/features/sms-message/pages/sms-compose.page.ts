import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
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
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  IonText,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { sendOutline } from 'ionicons/icons';

import { SmsService } from '../services/sms.service';

@Component({
  selector: 'app-sms-compose',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonBackButton,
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
    IonSpinner,
    IonTextarea,
    IonTitle,
    IonToolbar,
    IonText,
  ],
  templateUrl: './sms-compose.page.html',
  styleUrls: ['./sms-compose.page.scss'],
})
export class SmsComposePage {
  private readonly smsService = inject(SmsService);
  private readonly router = inject(Router);

  phoneNumber = signal('');
  message = signal('');
  isLoading = signal(false);
  error = signal('');
  success = signal('');

  // Icon properties
  readonly sendOutline = sendOutline;

  constructor() {
    addIcons({ sendOutline });
  }

  async sendSms(): Promise<void> {
    const phone = this.phoneNumber().trim();
    const msg = this.message().trim();

    if (!phone) {
      this.error.set('Veuillez saisir un numéro de téléphone.');
      return;
    }

    if (!msg) {
      this.error.set('Veuillez saisir un message.');
      return;
    }

    if (!this.isValidPhoneNumber(phone)) {
      this.error.set('Format de numéro de téléphone invalide.');
      return;
    }

    this.isLoading.set(true);
    this.error.set('');
    this.success.set('');

    try {
      const success = await this.smsService.sendSms(phone, msg);
      if (success) {
        this.success.set('SMS envoyé avec succès !');
        this.phoneNumber.set('');
        this.message.set('');

        // Redirection après 2 secondes
        setTimeout(() => {
          this.router.navigate(['/sms-message']);
        }, 2000);
      } else {
        this.error.set('Échec de l\'envoi du SMS.');
      }
    } catch (err) {
      console.error(err);
      this.error.set('Erreur lors de l\'envoi du SMS.');
    } finally {
      this.isLoading.set(false);
    }
  }

  private isValidPhoneNumber(phone: string): boolean {
    // Validation basique du numéro de téléphone
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{8,}$/;
    return phoneRegex.test(phone);
  }
}