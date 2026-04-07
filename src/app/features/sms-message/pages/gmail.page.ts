import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonModal,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  mailOutline,
  mailOpenOutline,
  sendOutline,
} from 'ionicons/icons';

import { GmailMessage } from '../models/sms.models';
import { SmsService } from '../services/sms.service';

@Component({
  selector: 'app-gmail',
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
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonListHeader,
    IonModal,
    IonTextarea,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './gmail.page.html',
  styleUrls: ['./gmail.page.scss'],
})
export class GmailPage implements OnInit {
  private readonly smsService = inject(SmsService);

  gmailMessages: GmailMessage[] = [];
  isComposeModalOpen = false;
  newEmailTo = '';
  newEmailSubject = '';
  newEmailBody = '';

  // Icon properties
  readonly mailOutline = mailOutline;
  readonly mailOpenOutline = mailOpenOutline;
  readonly sendOutline = sendOutline;
  readonly addOutline = addOutline;

  constructor() {
    addIcons({
      addOutline,
      mailOutline,
      mailOpenOutline,
      sendOutline,
    });
  }

  ngOnInit(): void {
    this.smsService.getGmailMessages().subscribe((messages) => {
      this.gmailMessages = messages;
    });
  }

  openComposeModal(): void {
    this.isComposeModalOpen = true;
    this.newEmailTo = '';
    this.newEmailSubject = '';
    this.newEmailBody = '';
  }

  closeComposeModal(): void {
    this.isComposeModalOpen = false;
  }

  async sendEmail(): Promise<void> {
    if (!this.newEmailTo.trim() || !this.newEmailSubject.trim() || !this.newEmailBody.trim()) {
      return;
    }

    try {
      await this.smsService.sendGmail(
        this.newEmailTo.trim(),
        this.newEmailSubject.trim(),
        this.newEmailBody.trim()
      );
      this.closeComposeModal();
    } catch (error) {
      console.error('Erreur lors de l\'envoi de l\'email:', error);
    }
  }

  formatTime(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit'
    }).format(date);
  }
}