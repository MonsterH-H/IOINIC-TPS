import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Note, NoteCategory } from '../models/note.model';

@Injectable({
  providedIn: 'root'
})
export class NoteService {
  private notes: Note[] = [
    {
      id: '1',
      title: 'Introduction to Ionic',
      content: 'Ionic is a powerful framework for building cross-platform mobile apps using web technologies like HTML, CSS, and JavaScript.',
      category: 'Cours',
      pinned: true,
      color: '#6C63FF',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '2',
      title: 'Calculator Logic',
      content: 'Need to implement the scientific functions for the calculator module. Focus on precision and handling edge cases.',
      category: 'Projet',
      pinned: false,
      color: '#FF6584',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '3',
      title: 'Shopping List',
      content: 'Milk, Bread, Eggs, Coffee, Fruits.',
      category: 'Perso',
      pinned: false,
      color: '#F7B731',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  private notesSubject = new BehaviorSubject<Note[]>(this.notes);

  constructor() { }

  getNotes(): Observable<Note[]> {
    return this.notesSubject.asObservable();
  }

  getNoteById(id: string): Note | undefined {
    return this.notes.find(n => n.id === id);
  }

  addNote(note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) {
    const newNote: Note = {
      ...note,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.notes = [newNote, ...this.notes];
    this.notesSubject.next(this.notes);
  }

  updateNote(id: string, updates: Partial<Note>) {
    this.notes = this.notes.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date() } : n);
    this.notesSubject.next(this.notes);
  }

  deleteNote(id: string) {
    this.notes = this.notes.filter(n => n.id !== id);
    this.notesSubject.next(this.notes);
  }

  togglePin(id: string) {
    const note = this.notes.find(n => n.id === id);
    if (note) {
      this.updateNote(id, { pinned: !note.pinned });
    }
  }
}
