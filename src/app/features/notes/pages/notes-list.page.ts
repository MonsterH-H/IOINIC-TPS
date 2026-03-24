import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  AlertController,
  IonBadge,
  IonButton,
  IonButtons,
  IonCol,
  IonContent,
  IonFab,
  IonFabButton,
  IonGrid,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonRefresher,
  IonRefresherContent,
  IonRow,
  IonSearchbar,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  bookOutline,
  chevronDownCircle,
  briefcaseOutline,
  createOutline,
  ellipsisHorizontalOutline,
  flaskOutline,
  heartOutline,
  personOutline,
  pin,
  searchOutline,
  trashOutline,
} from 'ionicons/icons';

import { NoteItemComponent } from '../components/note-item/note-item.component';
import { NoteFormComponent } from '../components/note-form/note-form.component';
import { Note, NoteCategory } from '../models/note.model';
import { NoteService } from '../services/note.service';

@Component({
  selector: 'app-notes-list',
  templateUrl: './notes-list.page.html',
  styleUrls: ['./notes-list.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonBadge,
    IonButton,
    IonButtons,
    IonCol,
    IonContent,
    IonFab,
    IonFabButton,
    IonGrid,
    IonHeader,
    IonIcon,
    IonMenuButton,
    IonRefresher,
    IonRefresherContent,
    IonRow,
    IonSearchbar,
    IonTitle,
    IonToolbar,
    NoteItemComponent,
  ],
})
export class NotesListPage implements OnInit {
  private readonly noteService = inject(NoteService);
  private readonly modalCtrl = inject(ModalController);
  private readonly alertCtrl = inject(AlertController);
  private readonly router = inject(Router);

  notes: Note[] = [];
  filteredNotes: Note[] = [];
  searchQuery = '';

  constructor() {
    addIcons({
      addOutline,
      pin,
      personOutline,
      bookOutline,
      chevronDownCircle,
      flaskOutline,
      briefcaseOutline,
      heartOutline,
      ellipsisHorizontalOutline,
      searchOutline,
      trashOutline,
      createOutline,
    });
  }

  ngOnInit(): void {
    this.noteService.getNotes().subscribe((notes) => {
      this.notes = notes;
      this.filterNotes();
    });
  }

  filterNotes(): void {
    this.filteredNotes = this.notes.filter(
      (note) =>
        note.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(this.searchQuery.toLowerCase()),
    );
  }

  async openAddNote(): Promise<void> {
    const modal = await this.modalCtrl.create({
      component: NoteFormComponent,
      cssClass: 'premium-modal',
    });

    await modal.present();
  }

  viewNote(id: string): void {
    this.router.navigate(['/notes', id]);
  }

  async editNote(note: Note): Promise<void> {
    const modal = await this.modalCtrl.create({
      component: NoteFormComponent,
      componentProps: { note },
      cssClass: 'premium-modal',
    });

    await modal.present();
  }

  async deleteNote(id: string): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Supprimer la note ?',
      message: 'Cette action est irreversible.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: () => this.noteService.deleteNote(id),
        },
      ],
    });

    await alert.present();
  }

  togglePin(id: string): void {
    this.noteService.togglePin(id);
  }

  doRefresh(event: CustomEvent<{ complete: () => void }>): void {
    setTimeout(() => {
      event.detail.complete();
    }, 700);
  }

  getCategoryIcon(category: NoteCategory): string {
    const icons: Record<NoteCategory, string> = {
      Cours: 'book-outline',
      TP: 'flask-outline',
      Projet: 'briefcase-outline',
      Perso: 'heart-outline',
      Autre: 'ellipsis-horizontal-outline',
    };

    return icons[category];
  }

  getCategoryColor(category: NoteCategory): string {
    const colors: Record<NoteCategory, string> = {
      Cours: '#0f766e',
      TP: '#15803d',
      Projet: '#0ea5e9',
      Perso: '#b45309',
      Autre: '#0f172a',
    };

    return colors[category];
  }
}
