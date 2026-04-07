import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { SmsMessage, Contact, GmailMessage } from '../models/sms.models';

@Injectable({
  providedIn: 'root',
})
export class SmsService {
  private readonly smsStorageKey = 'mestps-sms-messages';
  private readonly contactsStorageKey = 'mestps-contacts';
  private readonly gmailStorageKey = 'mestps-gmail-messages';

  private smsMessages$ = new BehaviorSubject<SmsMessage[]>(this.loadSmsMessages());
  private contacts$ = new BehaviorSubject<Contact[]>(this.loadContacts());
  private gmailMessages$ = new BehaviorSubject<GmailMessage[]>(this.loadGmailMessages());

  getSmsMessages(): Observable<SmsMessage[]> {
    return this.smsMessages$.asObservable();
  }

  getContacts(): Observable<Contact[]> {
    return this.contacts$.asObservable();
  }

  getGmailMessages(): Observable<GmailMessage[]> {
    return this.gmailMessages$.asObservable();
  }

  sendSms(phoneNumber: string, message: string): Promise<boolean> {
    return new Promise((resolve) => {
      // Simulation d'envoi SMS (dans un vrai projet, utiliser une API SMS)
      setTimeout(() => {
        const sms: SmsMessage = {
          id: Date.now().toString(),
          phoneNumber,
          message,
          timestamp: new Date(),
          isSent: true,
          contactName: this.findContactName(phoneNumber)
        };

        const currentMessages = this.smsMessages$.value;
        const updatedMessages = [sms, ...currentMessages];
        this.smsMessages$.next(updatedMessages);
        this.saveSmsMessages(updatedMessages);
        resolve(true);
      }, 1000);
    });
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
    return new Promise((resolve) => {
      // Simulation d'envoi Gmail (dans un vrai projet, utiliser Gmail API)
      setTimeout(() => {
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
      }, 1500);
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