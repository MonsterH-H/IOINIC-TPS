import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { 
  IonContent, IonHeader, IonToolbar, IonTitle, 
  IonButtons, IonBackButton, IonButton, IonIcon,
  IonBadge, IonFooter, IonGrid, IonRow, IonCol
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  pin, trashOutline, createOutline, 
  shareSocialOutline, timeOutline, bookOutline, 
  flaskOutline, briefcaseOutline, heartOutline, 
  ellipsisHorizontalOutline 
} from 'ionicons/icons';
import { NoteService } from '../services/note.service';
import { Note, NoteCategory } from '../models/note.model';

@Component({
  selector: 'app-note-details',
  templateUrl: './note-details.page.html',
  styleUrls: ['./note-details.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    IonContent, IonHeader, IonToolbar, IonTitle, 
    IonButtons, IonBackButton, IonButton, IonIcon,
    IonBadge, IonFooter, IonGrid, IonRow, IonCol
  ]
})
export class NoteDetailsPage implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private noteService = inject(NoteService);

  note?: Note;

  constructor() {
    addIcons({ 
      pin, trashOutline, createOutline, 
      shareSocialOutline, timeOutline, bookOutline, 
      flaskOutline, briefcaseOutline, heartOutline, 
      ellipsisHorizontalOutline 
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.note = this.noteService.getNoteById(id);
      if (!this.note) {
        this.router.navigate(['/notes']);
      }
    }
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
