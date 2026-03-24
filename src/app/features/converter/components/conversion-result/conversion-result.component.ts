import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonCard, IonCardContent, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { sparklesOutline } from 'ionicons/icons';

@Component({
  selector: 'app-conversion-result',
  templateUrl: './conversion-result.component.html',
  styleUrls: ['./conversion-result.component.scss'],
  standalone: true,
  imports: [CommonModule, IonCard, IonCardContent, IonIcon]
})
export class ConversionResultComponent {
  @Input() text: string = '';
  
  constructor() {
    addIcons({ sparklesOutline });
  }
}
