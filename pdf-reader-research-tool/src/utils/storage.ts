import { PDFDocument, UserSettings, ReadingSession } from '../types';

const DOCUMENTS_KEY = 'scholar_pdf_documents';
const SETTINGS_KEY = 'scholar_pdf_settings';
const SESSIONS_KEY = 'scholar_pdf_sessions';

export const storage = {
  // Documents
  getDocuments: (): PDFDocument[] => {
    try {
      const data = localStorage.getItem(DOCUMENTS_KEY);
      if (!data) return [];
      const docs = JSON.parse(data);
      return docs.map((doc: PDFDocument) => ({
        ...doc,
        lastOpened: new Date(doc.lastOpened),
        dateAdded: new Date(doc.dateAdded),
        highlights: doc.highlights.map(h => ({ ...h, createdAt: new Date(h.createdAt) })),
        bookmarks: doc.bookmarks.map(b => ({ ...b, createdAt: new Date(b.createdAt) })),
        notes: doc.notes.map(n => ({ ...n, createdAt: new Date(n.createdAt) })),
      }));
    } catch {
      return [];
    }
  },

  saveDocuments: (documents: PDFDocument[]) => {
    try {
      const docsToSave = documents.map(doc => ({
        ...doc,
        file: null, // Don't save File objects
      }));
      localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(docsToSave));
    } catch (e) {
      console.error('Error saving documents:', e);
    }
  },

  // Settings
  getSettings: (): UserSettings => {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      if (!data) return {
        theme: 'light',
        fontSize: 16,
        showClock: true,
        autoSave: true,
        defaultHighlightColor: '#FFEB3B',
      };
      return JSON.parse(data);
    } catch {
      return {
        theme: 'light',
        fontSize: 16,
        showClock: true,
        autoSave: true,
        defaultHighlightColor: '#FFEB3B',
      };
    }
  },

  saveSettings: (settings: UserSettings) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },

  // Sessions
  getSessions: (): ReadingSession[] => {
    try {
      const data = localStorage.getItem(SESSIONS_KEY);
      if (!data) return [];
      return JSON.parse(data).map((s: ReadingSession) => ({
        ...s,
        startTime: new Date(s.startTime),
        endTime: s.endTime ? new Date(s.endTime) : undefined,
      }));
    } catch {
      return [];
    }
  },

  saveSessions: (sessions: ReadingSession[]) => {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  },
};
