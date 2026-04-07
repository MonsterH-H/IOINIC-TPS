export interface SmsMessage {
  id: string;
  phoneNumber: string;
  message: string;
  timestamp: Date;
  isSent: boolean;
  contactName?: string;
}

export interface Contact {
  id: string;
  name: string;
  phoneNumber: string;
  email?: string;
  avatar?: string;
}

export interface GmailMessage {
  id: string;
  subject: string;
  from: string;
  to: string;
  body: string;
  timestamp: Date;
  isRead: boolean;
}