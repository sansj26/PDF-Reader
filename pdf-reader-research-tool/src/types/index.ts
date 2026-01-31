export interface PDFDocument {
  id: string;
  name: string;
  file: File | null;
  dataUrl: string;
  totalPages: number;
  currentPage: number;
  lastOpened: Date;
  dateAdded: Date;
  readingTime: number; // in seconds
  highlights: Highlight[];
  bookmarks: Bookmark[];
  notes: Note[];
}

export interface Highlight {
  id: string;
  pageNumber: number;
  text: string;
  color: string;
  colorName: string;
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  createdAt: Date;
}

export interface Bookmark {
  id: string;
  pageNumber: number;
  title: string;
  createdAt: Date;
}

export interface Note {
  id: string;
  pageNumber: number;
  content: string;
  createdAt: Date;
}

export interface ReadingSession {
  documentId: string;
  startTime: Date;
  endTime?: Date;
  pagesRead: number[];
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'sepia';
  fontSize: number;
  showClock: boolean;
  autoSave: boolean;
  defaultHighlightColor: string;
}

export const HIGHLIGHT_COLORS = [
  { name: 'Yellow', color: '#FFEB3B' },
  { name: 'Lime', color: '#CDDC39' },
  { name: 'Green', color: '#4CAF50' },
  { name: 'Cyan', color: '#00BCD4' },
  { name: 'Blue', color: '#2196F3' },
  { name: 'Indigo', color: '#3F51B5' },
  { name: 'Purple', color: '#9C27B0' },
  { name: 'Pink', color: '#E91E63' },
  { name: 'Red', color: '#F44336' },
  { name: 'Orange', color: '#FF9800' },
  { name: 'Peach', color: '#FFCCBC' },
  { name: 'Lavender', color: '#E1BEE7' },
];
