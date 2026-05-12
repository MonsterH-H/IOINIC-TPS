import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeCircleOutline, sparklesOutline, timeOutline } from 'ionicons/icons';

@Component({
  selector: 'app-calculator',
  templateUrl: './calculator.page.html',
  styleUrls: ['./calculator.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonMenuButton,
    IonTitle,
    IonToolbar,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CalculatorPage {
  display = '0';
  formula = '';
  history: string[] = [];

  constructor() {
    addIcons({ closeCircleOutline, sparklesOutline, timeOutline });
  }

  append(value: string): void {
    if (this.display === '0' && value !== '.') {
      this.display = value;
      return;
    }

    this.display += value;
  }

  setOperator(op: string): void {
    if (this.display === '0') {
      return;
    }

    this.formula += `${this.display} ${op} `;
    this.display = '0';
  }

  clear(): void {
    this.display = '0';
    this.formula = '';
  }

  deleteLast(): void {
    this.display = this.display.length > 1 ? this.display.slice(0, -1) : '0';
  }

  toggleSign(): void {
    if (this.display !== '0') {
      this.display = String(Number(this.display) * -1);
    }
  }

  percent(): void {
    this.display = String(Number(this.display) / 100);
  }

  calculate(): void {
    if (!this.formula) {
      return;
    }

    const fullFormula = `${this.formula}${this.display}`;

    try {
      // Commentaire en francais : on evalue uniquement la formule deja composee par les boutons de l interface.
      const result = Function(`"use strict"; return (${fullFormula});`)() as number;
      this.history.unshift(`${fullFormula} = ${result}`);
      this.history = this.history.slice(0, 5);
      this.display = String(result);
      this.formula = '';
    } catch {
      this.display = 'Erreur';
      this.formula = '';
    }
  }
}
