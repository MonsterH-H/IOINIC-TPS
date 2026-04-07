import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { SmsMessage, Contact, GmailMessage } from '../models/sms.models';
import { EmailComposer } from 'capacitor-email-composer';

// Configuration pour l'API SMS (Twilio, AWS SNS, etc.)
interface SmsConfig {
  apiKey: string;
  apiUrl: string;
  senderName: string;
}

@Injectable({
  providedIn: 'root',
})
export class SmsService {
  private readonly smsStorageKey = 'mestps-sms-messages';
  private readonly contactsStorageKey = 'mestps-contacts';
  private readonly gmailStorageKey = 'mestps-gmail-messages';
  private readonly smsConfigKey = 'mestps-sms-config';
  
  // Valeurs par défaut pour la configuration SMS
  private smsConfig: SmsConfig = {
    apiKey: localStorage.getItem(`${this.smsConfigKey}-apikey`) || '',
    apiUrl: localStorage.getItem(`${this.smsConfigKey}-url`) || 'https://api.twilio.com/sms/send',
    senderName: localStorage.getItem(`${this.smsConfigKey}-sender`) || 'MESTPS'
  };

  private smsMessages$ = new BehaviorSubject<SmsMessage[]>(this.loadSmsMessages());
  private contacts$ = new BehaviorSubject<Contact[]>(this.loadContacts());
  private gmailMessages$ = new BehaviorSubject<GmailMessage[]>(this.loadGmailMessages());

  constructor(private http: HttpClient) {
    this.initializeSmsConfig();
  }

  private initializeSmsConfig(): void {
    // Vérifie que la configuration SMS est valide
    if (!this.smsConfig.apiKey) {
      console.warn('Configuration SMS non complète. Veuillez configurer les paramètres SMS.');
    }
  }

  getSmsMessages(): Observable<SmsMessage[]> {
    return this.smsMessages$.asObservable();
  }

  getContacts(): Observable<Contact[]> {
    return this.contacts$.asObservable();
  }

  getGmailMessages(): Observable<GmailMessage[]> {
    return this.gmailMessages$.asObservable();
  }

  // Configuration du service SMS
  setSmsConfig(config: SmsConfig): void {
    this.smsConfig = config;
    localStorage.setItem(`${this.smsConfigKey}-apikey`, config.apiKey);
    localStorage.setItem(`${this.smsConfigKey}-url`, config.apiUrl);
    localStorage.setItem(`${this.smsConfigKey}-sender`, config.senderName);
  }

  getSmsConfig(): SmsConfig {
    return this.smsConfig;
  }

  sendSms(phoneNumber: string, message: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      // Validation des données d'entrée
      if (!phoneNumber || !phoneNumber.trim()) {
        reject(new Error('Le numéro de téléphone est requis'));
        return;
      }

      if (!message || !message.trim()) {
        reject(new Error('Le message ne peut pas être vide'));
        return;
      }

      // Validation stricte du format du numéro de téléphone
      const cleanPhone = phoneNumber.trim().replace(/[\s\-\(\)]/g, '');
      const phoneRegex = /^[\+]?[0-9]{10,15}$/;
      
      if (!phoneRegex.test(cleanPhone)) {
        reject(new Error('Format de numéro de téléphone invalide. Utilisez 10-15 chiffres.'));
        return;
      }

      // Vérifier la longueur du message
      if (message.length > 1600) {
        reject(new Error('Le message est trop long (max 1600 caractères)'));
        return;
      }

      // Envoyer le SMS via API réelle ou simulation
      this.sendSmsViaApi(cleanPhone, message).then(
        (response) => {
          // Créer l'enregistrement du SMS
          const sms: SmsMessage = {
            id: response.messageId || Date.now().toString(),
            phoneNumber: cleanPhone,
            message: message.trim(),
            timestamp: new Date(),
            isSent: true,
            contactName: this.findContactName(cleanPhone)
          };

          const currentMessages = this.smsMessages$.value;
          const updatedMessages = [sms, ...currentMessages];
          this.smsMessages$.next(updatedMessages);
          this.saveSmsMessages(updatedMessages);
          resolve(true);
        },
        (error) => reject(error)
      ).catch((error) => {
        reject(new Error(`Erreur lors de l'envoi du SMS: ${error.message}`));
      });
    });
  }

  private async sendSmsViaApi(phoneNumber: string, message: string): Promise<any> {
    // Si pas de configuration d'API, simuler l'envoi pour le développement
    if (!this.smsConfig.apiKey) {
      console.warn('SMS API non configurée. Simulation d\'envoi...');
      return new Promise(resolve => {
        setTimeout(() => {
          resolve({
            messageId: Date.now().toString(),
            status: 'sent'
          });
        }, 500);
      });
    }

    // Envoi réel via l'API configurée (exemple Twilio)
    try {
      const payload = {
        to: phoneNumber,
        message: message,
        from: this.smsConfig.senderName
      };

      const response = await this.http.post<any>(this.smsConfig.apiUrl, payload, {
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': this.smsConfig.apiKey
        },
        responseType: 'json'
      }).toPromise();

      return response;
    } catch (error) {
      if (error instanceof HttpErrorResponse) {
        if (error.status === 0) {
          throw new Error('Erreur de connexion réseau. Veuillez vérifier votre connexion internet.');
        } else if (error.status === 401) {
          throw new Error('Clé API SMS invalide. Veuillez vérifier la configuration.');
        } else if (error.status === 400) {
          throw new Error('Numéro de téléphone invalide ou message trop long.');
        } else {
          throw new Error(`Erreur API SMS: ${error.status} ${error.statusText}`);
        }
      }
      throw error;
    }
  }

  addContact(contact: Omit<Contact, 'id'>): void {
    const newContact: Contact = {
      ...contact,
      id: Date.now().toString()
    };

    const currentContacts = this.contacts$.value;
    const updatedContacts = [...currentContacts, newContact];
    this.contacts$.next(updatedContacts);
    this.saveContacts(updatedContacts);
  }

  updateContact(id: string, updates: Partial<Contact>): void {
    const currentContacts = this.contacts$.value;
    const updatedContacts = currentContacts.map(contact =>
      contact.id === id ? { ...contact, ...updates } : contact
    );
    this.contacts$.next(updatedContacts);
    this.saveContacts(updatedContacts);
  }

  deleteContact(id: string): void {
    const currentContacts = this.contacts$.value;
    const updatedContacts = currentContacts.filter(contact => contact.id !== id);
    this.contacts$.next(updatedContacts);
    this.saveContacts(updatedContacts);
  }

  sendGmail(to: string, subject: string, body: string): Promise<boolean> {
    return new Promise(async (resolve, reject) => {
      try {
        // Vérifier si le plugin est disponible
        const canSend = await EmailComposer.hasAccount();
        if (!canSend.hasAccount) {
          reject(new Error('Aucune application email configurée sur cet appareil'));
          return;
        }

        // Ouvrir l'application email native avec les données pré-remplies
        await EmailComposer.open({
          to: [to],
          subject: subject,
          body: body,
          isHtml: false
        });

        // Ajouter l'email à l'historique local (pour l'affichage dans l'app)
        const email: GmailMessage = {
          id: Date.now().toString(),
          subject,
          from: 'user@mestps.com',
          to,
          body,
          timestamp: new Date(),
          isRead: true
        };

        const currentMessages = this.gmailMessages$.value;
        const updatedMessages = [email, ...currentMessages];
        this.gmailMessages$.next(updatedMessages);
        this.saveGmailMessages(updatedMessages);

        resolve(true);
      } catch (error) {
        reject(error);
      }
    });
  }

  private findContactName(phoneNumber: string): string | undefined {
    const contacts = this.contacts$.value;
    const contact = contacts.find(c => c.phoneNumber === phoneNumber);
    return contact?.name;
  }

  private loadSmsMessages(): SmsMessage[] {
    const stored = localStorage.getItem(this.smsStorageKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((sms: any) => ({
        ...sms,
        timestamp: new Date(sms.timestamp)
      }));
    }
    return [];
  }

  private saveSmsMessages(messages: SmsMessage[]): void {
    localStorage.setItem(this.smsStorageKey, JSON.stringify(messages));
  }

  private loadContacts(): Contact[] {
    const stored = localStorage.getItem(this.contactsStorageKey);
    return stored ? JSON.parse(stored) : [];
  }

  private saveContacts(contacts: Contact[]): void {
    localStorage.setItem(this.contactsStorageKey, JSON.stringify(contacts));
  }

  private loadGmailMessages(): GmailMessage[] {
    const stored = localStorage.getItem(this.gmailStorageKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((email: any) => ({
        ...email,
        timestamp: new Date(email.timestamp)
      }));
    }
    return [];
  }

  private saveGmailMessages(messages: GmailMessage[]): void {
    localStorage.setItem(this.gmailStorageKey, JSON.stringify(messages));
  }
}