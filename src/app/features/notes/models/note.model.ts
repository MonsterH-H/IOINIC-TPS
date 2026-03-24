export type NoteCategory = 'Cours' | 'TP' | 'Projet' | 'Perso' | 'Autre';

export interface Note {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  pinned: boolean;
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

export const CATEGORY_COLORS: Record<NoteCategory, string> = {
  Cours:   '#6C63FF',
  TP:      '#43E97B',
  Projet:  '#FF6584',
  Perso:   '#F7B731',
  Autre:   '#45AAF2',
};

export const CATEGORY_ICONS: Record<NoteCategory, string> = {
  Cours:   'book-outline',
  TP:      'flask-outline',
  Projet:  'briefcase-outline',
  Perso:   'heart-outline',
  Autre:   'ellipsis-horizontal-outline',
};
