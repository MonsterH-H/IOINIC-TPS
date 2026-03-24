import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { bulbOutline, refreshOutline } from 'ionicons/icons';

@Component({
  selector: 'app-jeu-hasard',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './jeu-hasard.component.html',
  styleUrls: ['./jeu-hasard.component.scss'],
})
export class JeuHasardComponent {
  // Commentaire en francais : etat principal du jeu.
  nombreSecret = 0;
  tentativesRestantes = 5;
  tentativesMax = 5;
  message = '';
  partieTerminee = false;
  nombreSaisi: number | null = null;
  historique: number[] = [];

  constructor() {
    addIcons({ bulbOutline, refreshOutline });
    this.nouvellePartie();
  }

  nouvellePartie(): void {
    this.nombreSecret = Math.floor(Math.random() * 100) + 1;
    this.tentativesRestantes = this.tentativesMax;
    this.message = `Trouvez le nombre secret (entre 1 et 100). Il vous reste ${this.tentativesRestantes} tentatives.`;
    this.partieTerminee = false;
    this.nombreSaisi = null;
    this.historique = [];
  }

  verifierNombre(): void {
    if (this.partieTerminee) {
      return;
    }

    if (this.nombreSaisi === null || this.nombreSaisi === undefined) {
      this.message = 'Veuillez entrer un nombre.';
      return;
    }

    if (this.nombreSaisi <= 0) {
      this.message = 'Veuillez entrer un nombre positif.';
      return;
    }

    if (Number.isNaN(this.nombreSaisi)) {
      this.message = 'Ce n est pas un nombre valide.';
      return;
    }

    this.historique.push(this.nombreSaisi);
    this.tentativesRestantes--;

    if (this.nombreSaisi === this.nombreSecret) {
      this.message = 'Bravo, vous avez gagne.';
      this.partieTerminee = true;
    } else if (this.tentativesRestantes === 0) {
      this.message = `Perdu. Le nombre secret etait ${this.nombreSecret}.`;
      this.partieTerminee = true;
    } else if (this.nombreSaisi > this.nombreSecret) {
      this.message = `Trop haut. Il vous reste ${this.tentativesRestantes} tentative(s).`;
    } else {
      this.message = `Trop bas. Il vous reste ${this.tentativesRestantes} tentative(s).`;
    }

    this.nombreSaisi = null;
  }

  getPourcentageTentatives(): number {
    return (this.tentativesRestantes / this.tentativesMax) * 100;
  }
}
