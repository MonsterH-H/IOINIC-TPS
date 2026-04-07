import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AlertController,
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
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  callOutline,
  mailOutline,
  personOutline,
  trashOutline,
} from 'ionicons/icons';

import { Contact } from '../models/sms.models';
import { SmsService } from '../services/sms.service';

@Component({
  selector: 'app-contacts',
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
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './contacts.page.html',
  styleUrls: ['./contacts.page.scss'],
})
export class ContactsPage implements OnInit {
  private readonly smsService = inject(SmsService);
  private readonly alertCtrl = inject(AlertController);

  contacts: Contact[] = [];
  isAddModalOpen = false;
  newContactName = '';
  newContactPhone = '';
  newContactEmail = '';

  // Icon properties
  readonly personOutline = personOutline;
  readonly callOutline = callOutline;
  readonly mailOutline = mailOutline;
  readonly trashOutline = trashOutline;
  readonly addOutline = addOutline;

  constructor() {
    addIcons({
      addOutline,
      callOutline,
      mailOutline,
      personOutline,
      trashOutline,
    });
  }

  ngOnInit(): void {
    this.smsService.getContacts().subscribe((contacts) => {
      this.contacts = contacts;
    });
  }

  openAddModal(): void {
    this.isAddModalOpen = true;
    this.newContactName = '';
    this.newContactPhone = '';
    this.newContactEmail = '';
  }

  closeAddModal(): void {
    this.isAddModalOpen = false;
  }

  addContact(): void {
    if (!this.newContactName.trim() || !this.newContactPhone.trim()) {
      return;
    }

    this.smsService.addContact({
      name: this.newContactName.trim(),
      phoneNumber: this.newContactPhone.trim(),
      email: this.newContactEmail.trim() || undefined,
    });

    this.closeAddModal();
  }

  async deleteContact(contact: Contact): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Supprimer le contact ?',
      message: `Voulez-vous vraiment supprimer ${contact.name} ?`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: () => this.smsService.deleteContact(contact.id),
        },
      ],
    });

    await alert.present();
  }

  callContact(phoneNumber: string): void {
    // Simulation d'appel téléphonique
    window.open(`tel:${phoneNumber}`, '_self');
  }

  emailContact(email: string): void {
    // Simulation d'envoi d'email
    window.open(`mailto:${email}`, '_self');
  }
}