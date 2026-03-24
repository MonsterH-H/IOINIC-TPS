import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  IonCard, IonCardHeader, IonCardSubtitle, 
  IonCardTitle, IonCardContent, IonIcon, 
  IonBadge, IonButton 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { pin, pinOutline, trashOutline, createOutline, bookOutline, flaskOutline, briefcaseOutline, heartOutline, ellipsisHorizontalOutline } from 'ionicons/icons';
import { Note, NoteCategory } from '../../models/note.model';

@Component({
  selector: 'app-note-item',
  templateUrl: './note-item.component.html',
  styleUrls: ['./note-item.component.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    IonCard, IonCardHeader, IonCardSubtitle, 
    IonCardTitle, IonCardContent, IonIcon, 
    IonBadge, IonButton
  ]
})
export class NoteItemComponent {
  @Input() note!: Note;
  @Output() edit = new EventEmitter<Note>();
  @Output() delete = new EventEmitter<string>();
  @Output() togglePin = new EventEmitter<string>();

  constructor() {
    addIcons({ 
      pin, trashOutline, createOutline, 
      pinOutline,
      bookOutline, flaskOutline, briefcaseOutline, 
      heartOutline, ellipsisHorizontalOutline 
    });
  }

  getCategoryIcon(category: NoteCategory): string {
    const icons: Record<NoteCategory, string> = {
      Cours: 'book-outline',
      TP: 'flask-outline',
      Projet: 'briefcase-outline',
      Perso: 'heart-outline',
      Autre: 'ellipsis-horizontal-outline'
    };
    return icons[category];
  }

  getCategoryColor(category: NoteCategory): string {
    const colors: Record<NoteCategory, string> = {
      Cours: '#6C63FF',
      TP: '#43E97B',
      Projet: '#FF6584',
      Perso: '#F7B731',
      Autre: '#45AAF2'
    };
    return colors[category];
  }
}
