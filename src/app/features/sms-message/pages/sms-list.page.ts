import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenuButton,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  chatbubbleEllipsesOutline,
  mailOutline,
  peopleOutline,
  refreshOutline,
  sendOutline,
} from 'ionicons/icons';

import { SmsMessage } from '../models/sms.models';
import { SmsService } from '../services/sms.service';

@Component({
  selector: 'app-sms-list',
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
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonListHeader,
    IonMenuButton,
    IonRefresher,
    IonRefresherContent,
    IonSegment,
    IonSegmentButton,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './sms-list.page.html',
  styleUrls: ['./sms-list.page.scss'],
})
export class SmsListPage implements OnInit {
  private readonly smsService = inject(SmsService);
  private readonly router = inject(Router);

  smsMessages: SmsMessage[] = [];
  filteredMessages: SmsMessage[] = [];
  activeTab: 'all' | 'sent' | 'received' = 'all';

  // Icon properties
  readonly sendOutline = sendOutline;
  readonly peopleOutline = peopleOutline;
  readonly mailOutline = mailOutline;
  readonly chatbubbleEllipsesOutline = chatbubbleEllipsesOutline;
  readonly addOutline = addOutline;

  constructor() {
    addIcons({
      addOutline,
      chatbubbleEllipsesOutline,
      mailOutline,
      peopleOutline,
      refreshOutline,
      sendOutline,
    });
  }

  ngOnInit(): void {
    this.smsService.getSmsMessages().subscribe((messages) => {
      this.smsMessages = messages;
      this.filterMessages();
    });
  }

  filterMessages(): void {
    switch (this.activeTab) {
      case 'sent':
        this.filteredMessages = this.smsMessages.filter(msg => msg.isSent);
        break;
      case 'received':
        this.filteredMessages = this.smsMessages.filter(msg => !msg.isSent);
        break;
      default:
        this.filteredMessages = this.smsMessages;
    }
  }

  onTabChange(event: any): void {
    this.activeTab = event.detail.value;
    this.filterMessages();
  }

  composeSms(): void {
    this.router.navigate(['/sms-message/compose']);
  }

  viewContacts(): void {
    this.router.navigate(['/sms-message/contacts']);
  }

  viewGmail(): void {
    this.router.navigate(['/sms-message/gmail']);
  }

  doRefresh(event: CustomEvent<{ complete: () => void }>): void {
    setTimeout(() => {
      event.detail.complete();
    }, 1000);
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
