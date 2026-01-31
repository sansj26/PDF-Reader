import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Dashboard } from './components/Dashboard';
import { PDFViewer } from './components/PDFViewer';
import { WelcomeModal } from './components/WelcomeModal';
import { PDFDocument, UserSettings } from './types';
import { storage } from './utils/storage';

const WELCOME_SHOWN_KEY = 'scholar_pdf_welcome_shown';

export function App() {
  const [documents, setDocuments] = useState<PDFDocument[]>([]);
  const [settings, setSettings] = useState<UserSettings>(storage.getSettings());
  const [activeDocument, setActiveDocument] = useState<PDFDocument | null>(null);
  const [totalReadingTime, setTotalReadingTime] = useState(0);
  const [showWelcome, setShowWelcome] = useState(false);
  
  // Check if welcome should be shown
  useEffect(() => {
    const welcomed = localStorage.getItem(WELCOME_SHOWN_KEY);
    if (!welcomed) {
      setShowWelcome(true);
    }
  }, []);

  const handleCloseWelcome = useCallback(() => {
    setShowWelcome(false);
    localStorage.setItem(WELCOME_SHOWN_KEY, 'true');
  }, []);

  // Load data on mount
  useEffect(() => {
    const savedDocs = storage.getDocuments();
    setDocuments(savedDocs);
    
    // Calculate total reading time
    const total = savedDocs.reduce((sum, doc) => sum + doc.readingTime, 0);
    setTotalReadingTime(total);
  }, []);

  // Save documents when changed
  useEffect(() => {
    storage.saveDocuments(documents);
  }, [documents]);

  // Save settings when changed
  useEffect(() => {
    storage.saveSettings(settings);
  }, [settings]);

  const handleUploadDocument = useCallback(async (file: File) => {
    try {
      // Convert file to data URL for storage
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const newDoc: PDFDocument = {
        id: uuidv4(),
        name: file.name,
        file: file,
        dataUrl: dataUrl,
        totalPages: 0, // Will be updated when opened
        currentPage: 1,
        lastOpened: new Date(),
        dateAdded: new Date(),
        readingTime: 0,
        highlights: [],
        bookmarks: [],
        notes: [],
      };

      setDocuments(prev => [...prev, newDoc]);
    } catch (error) {
      console.error('Error uploading document:', error);
      alert('Error uploading PDF. Please try again.');
    }
  }, []);

  const handleOpenDocument = useCallback((doc: PDFDocument) => {
    // Update last opened time
    const updatedDoc = { ...doc, lastOpened: new Date() };
    setDocuments(prev => prev.map(d => d.id === doc.id ? updatedDoc : d));
    setActiveDocument(updatedDoc);
  }, []);

  const handleDeleteDocument = useCallback((id: string) => {
    if (confirm('Are you sure you want to delete this document? All highlights and notes will be lost.')) {
      setDocuments(prev => prev.filter(d => d.id !== id));
    }
  }, []);

  const handleUpdateDocument = useCallback((updatedDoc: PDFDocument) => {
    setDocuments(prev => prev.map(d => d.id === updatedDoc.id ? updatedDoc : d));
    setActiveDocument(updatedDoc);
  }, []);

  const handleBackToDashboard = useCallback(() => {
    setActiveDocument(null);
  }, []);

  const handleSettingsChange = useCallback((newSettings: UserSettings) => {
    setSettings(newSettings);
  }, []);

  const handleUpdateReadingTime = useCallback((seconds: number) => {
    setTotalReadingTime(prev => prev + seconds);
  }, []);

  if (activeDocument) {
    return (
      <PDFViewer
        document={activeDocument}
        settings={settings}
        onBack={handleBackToDashboard}
        onUpdateDocument={handleUpdateDocument}
        onUpdateReadingTime={handleUpdateReadingTime}
      />
    );
  }

  return (
    <>
      {showWelcome && <WelcomeModal onClose={handleCloseWelcome} />}
      <Dashboard
        documents={documents}
        settings={settings}
        onOpenDocument={handleOpenDocument}
        onUploadDocument={handleUploadDocument}
        onDeleteDocument={handleDeleteDocument}
        onSettingsChange={handleSettingsChange}
        totalReadingTime={totalReadingTime}
      />
    </>
  );
}
