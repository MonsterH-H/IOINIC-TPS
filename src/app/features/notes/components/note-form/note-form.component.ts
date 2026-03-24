import { Component, OnInit, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { 
  IonHeader, IonToolbar, IonTitle, IonButtons, 
  IonButton, IonContent, IonItem, IonLabel, 
  IonInput, IonTextarea, IonSelect, IonSelectOption,
  IonIcon, IonToggle, ModalController 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline, saveOutline, bookOutline, flaskOutline, briefcaseOutline, heartOutline, ellipsisHorizontalOutline } from 'ionicons/icons';
import { NoteService } from '../../services/note.service';
import { Note, NoteCategory } from '../../models/note.model';

@Component({
  selector: 'app-note-form',
  templateUrl: './note-form.component.html',
  styleUrls: ['./note-form.component.scss'],
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    IonHeader, IonToolbar, IonTitle, IonButtons, 
    IonButton, IonContent, IonItem, IonLabel, 
    IonInput, IonTextarea, IonSelect, IonSelectOption,
    IonIcon, IonToggle
  ]
})
export class NoteFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private noteService = inject(NoteService);
  private modalCtrl = inject(ModalController);

  @Input() note?: Note;

  noteForm: FormGroup;
  categories: NoteCategory[] = ['Cours', 'TP', 'Projet', 'Perso', 'Autre'];

  constructor() {
    addIcons({ closeOutline, saveOutline, bookOutline, flaskOutline, briefcaseOutline, heartOutline, ellipsisHorizontalOutline });
    this.noteForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      content: ['', [Validators.required]],
      category: ['Cours', [Validators.required]],
      pinned: [false],
      color: ['#6C63FF']
    });
  }

  ngOnInit() {
    if (this.note) {
      this.noteForm.patchValue(this.note);
    }
  }

  dismiss() {
    this.modalCtrl.dismiss();
  }

  save() {
    if (this.noteForm.valid) {
      const data = this.noteForm.value;
      if (this.note) {
        this.noteService.updateNote(this.note.id, data);
      } else {
        this.noteService.addNote(data);
      }
      this.modalCtrl.dismiss(true);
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
}
