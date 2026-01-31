import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument, Highlight, Bookmark, Note, HIGHLIGHT_COLORS, UserSettings } from '../types';
import { exportHighlightsAsDoc, exportNotesAsDoc } from '../utils/exportSummary';
import {
  ArrowLeft, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Search, X,
  Highlighter, BookmarkPlus, StickyNote, Download, Printer, RotateCw,
  Maximize2, Minimize2, Type, FileText, List, Grid3X3,
  Clock, Trash2, ChevronDown
} from 'lucide-react';

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

interface PDFViewerProps {
  document: PDFDocument;
  settings: UserSettings;
  onBack: () => void;
  onUpdateDocument: (doc: PDFDocument) => void;
  onUpdateReadingTime: (seconds: number) => void;
}

export const PDFViewer: React.FC<PDFViewerProps> = ({
  document: pdfDoc,
  settings,
  onBack,
  onUpdateDocument,
  onUpdateReadingTime,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdfDocument, setPdfDocument] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [currentPage, setCurrentPage] = useState(pdfDoc.currentPage || 1);
  const [totalPages, setTotalPages] = useState(pdfDoc.totalPages || 0);
  const [scale, setScale] = useState(1.2);
  const [rotation, setRotation] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ page: number; matches: number }[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [showSidebar, setSidebar] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<'highlights' | 'bookmarks' | 'notes' | 'thumbnails'>('highlights');
  const [selectedColor, setSelectedColor] = useState(HIGHLIGHT_COLORS[0]);
  const [highlightMode, setHighlightMode] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [textContent, setTextContent] = useState<string>('');
  const [selectedText, setSelectedText] = useState('');
  const [selectionPosition, setSelectionPosition] = useState<{ x: number; y: number } | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pageInput, setPageInput] = useState(currentPage.toString());
  const [fontInfo, setFontInfo] = useState<string[]>([]);
  const [sessionTime, setSessionTime] = useState(0);
  const readingTimeRef = useRef<number>(0);

  // Reading time tracker
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionTime(prev => prev + 1);
      readingTimeRef.current += 1;
    }, 1000);

    return () => {
      clearInterval(timer);
      onUpdateReadingTime(readingTimeRef.current);
    };
  }, [onUpdateReadingTime]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      switch (e.key) {
        case 'ArrowRight':
        case 'PageDown':
          goToPage(currentPage + 1);
          break;
        case 'ArrowLeft':
        case 'PageUp':
          goToPage(currentPage - 1);
          break;
        case '+':
        case '=':
          setScale(s => Math.min(3, s + 0.2));
          break;
        case '-':
          setScale(s => Math.max(0.5, s - 0.2));
          break;
        case 'f':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            setShowSearch(true);
          }
          break;
        case 'Escape':
          setShowSearch(false);
          setShowColorPicker(false);
          setShowExportMenu(false);
          break;
        case 'Home':
          goToPage(1);
          break;
        case 'End':
          goToPage(totalPages);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, totalPages]);

  // Load PDF
  useEffect(() => {
    const loadPdf = async () => {
      if (!pdfDoc.dataUrl) return;
      
      try {
        setIsLoading(true);
        const loadingTask = pdfjsLib.getDocument(pdfDoc.dataUrl);
        const pdf = await loadingTask.promise;
        setPdfDocument(pdf);
        setTotalPages(pdf.numPages);
        
        // Update document with total pages if needed
        if (pdfDoc.totalPages !== pdf.numPages) {
          onUpdateDocument({ ...pdfDoc, totalPages: pdf.numPages });
        }
      } catch (error) {
        console.error('Error loading PDF:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPdf();
  }, [pdfDoc.dataUrl]);

  // Render page
  const renderPage = useCallback(async (pageNum: number) => {
    if (!pdfDocument || !canvasRef.current) return;

    try {
      const page = await pdfDocument.getPage(pageNum);
      const viewport = page.getViewport({ scale, rotation });
      
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (!context) return;

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({
        canvasContext: context,
        viewport,
      }).promise;

      // Extract text content
      const textContentData = await page.getTextContent();
      const text = textContentData.items.map((item: unknown) => (item as { str: string }).str).join(' ');
      setTextContent(text);

      // Extract font information
      const fonts = new Set<string>();
      textContentData.items.forEach((item: unknown) => {
        const typedItem = item as { fontName?: string };
        if (typedItem.fontName) {
          fonts.add(typedItem.fontName);
        }
      });
      setFontInfo(Array.from(fonts));

    } catch (error) {
      console.error('Error rendering page:', error);
    }
  }, [pdfDocument, scale, rotation]);

  useEffect(() => {
    renderPage(currentPage);
  }, [currentPage, renderPage]);

  // Save progress
  useEffect(() => {
    const timer = setTimeout(() => {
      onUpdateDocument({
        ...pdfDoc,
        currentPage,
        lastOpened: new Date(),
        readingTime: pdfDoc.readingTime + readingTimeRef.current,
      });
    }, 1000);
    return () => clearTimeout(timer);
  }, [currentPage]);

  // Handle text selection
  useEffect(() => {
    const handleMouseUp = () => {
      const selection = window.getSelection();
      if (selection && selection.toString().trim()) {
        setSelectedText(selection.toString());
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setSelectionPosition({ x: rect.x + rect.width / 2, y: rect.y - 10 });
      } else {
        setSelectedText('');
        setSelectionPosition(null);
      }
    };

    window.addEventListener('mouseup', handleMouseUp);
    return () => window.removeEventListener('mouseup', handleMouseUp);
  }, []);

  // Navigation
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setPageInput(page.toString());
    }
  };

  const handlePageInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const page = parseInt(pageInput);
    if (!isNaN(page)) goToPage(page);
  };

  // Search
  const handleSearch = async () => {
    if (!pdfDocument || !searchQuery.trim()) return;
    
    const results: { page: number; matches: number }[] = [];
    
    for (let i = 1; i <= totalPages; i++) {
      const page = await pdfDocument.getPage(i);
      const textContent = await page.getTextContent();
      const text = textContent.items.map((item: unknown) => (item as { str: string }).str).join(' ').toLowerCase();
      const matches = (text.match(new RegExp(searchQuery.toLowerCase(), 'g')) || []).length;
      if (matches > 0) {
        results.push({ page: i, matches });
      }
    }
    
    setSearchResults(results);
    if (results.length > 0) {
      goToPage(results[0].page);
    }
  };

  // Highlight
  const addHighlight = () => {
    if (!selectedText) return;
    
    const highlight: Highlight = {
      id: Date.now().toString(),
      pageNumber: currentPage,
      text: selectedText,
      color: selectedColor.color,
      colorName: selectedColor.name,
      position: { x: 0, y: 0, width: 100, height: 20 },
      createdAt: new Date(),
    };

    onUpdateDocument({
      ...pdfDoc,
      highlights: [...pdfDoc.highlights, highlight],
    });

    setSelectedText('');
    setSelectionPosition(null);
    window.getSelection()?.removeAllRanges();
  };

  // Bookmark
  const addBookmark = () => {
    const title = prompt('Enter bookmark title:', `Page ${currentPage}`);
    if (!title) return;

    const bookmark: Bookmark = {
      id: Date.now().toString(),
      pageNumber: currentPage,
      title,
      createdAt: new Date(),
    };

    onUpdateDocument({
      ...pdfDoc,
      bookmarks: [...pdfDoc.bookmarks, bookmark],
    });
  };

  // Note
  const addNote = () => {
    if (!noteInput.trim()) return;

    const note: Note = {
      id: Date.now().toString(),
      pageNumber: currentPage,
      content: noteInput,
      createdAt: new Date(),
    };

    onUpdateDocument({
      ...pdfDoc,
      notes: [...pdfDoc.notes, note],
    });

    setNoteInput('');
    setShowNoteModal(false);
  };

  // Delete handlers
  const deleteHighlight = (id: string) => {
    onUpdateDocument({
      ...pdfDoc,
      highlights: pdfDoc.highlights.filter(h => h.id !== id),
    });
  };

  const deleteBookmark = (id: string) => {
    onUpdateDocument({
      ...pdfDoc,
      bookmarks: pdfDoc.bookmarks.filter(b => b.id !== id),
    });
  };

  const deleteNote = (id: string) => {
    onUpdateDocument({
      ...pdfDoc,
      notes: pdfDoc.notes.filter(n => n.id !== id),
    });
  };

  // Fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Print
  const handlePrint = () => {
    const printWindow = window.open(pdfDoc.dataUrl, '_blank');
    if (printWindow) {
      printWindow.onload = () => printWindow.print();
    }
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const themeStyles = {
    light: { bg: 'bg-gray-100', card: 'bg-white', text: 'text-gray-800' },
    dark: { bg: 'bg-gray-900', card: 'bg-gray-800', text: 'text-gray-100' },
    sepia: { bg: 'bg-amber-100', card: 'bg-amber-50', text: 'text-amber-900' },
  };

  const theme = themeStyles[settings.theme];

  return (
    <div ref={containerRef} className={`h-screen flex flex-col ${theme.bg} ${theme.text}`}>
      {/* Toolbar */}
      <div className={`${theme.card} border-b px-4 py-2 flex items-center gap-2 flex-wrap shadow-sm`}>
        <button onClick={onBack} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg" title="Back to Dashboard">
          <ArrowLeft className="w-5 h-5" />
        </button>
        
        <div className="h-6 w-px bg-gray-300 mx-2" />
        
        {/* Navigation */}
        <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage <= 1} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg disabled:opacity-50">
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        <form onSubmit={handlePageInputSubmit} className="flex items-center gap-1">
          <input
            type="text"
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            className="w-14 px-2 py-1 border rounded text-center bg-transparent"
          />
          <span>/ {totalPages}</span>
        </form>
        
        <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage >= totalPages} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg disabled:opacity-50">
          <ChevronRight className="w-5 h-5" />
        </button>

        <div className="h-6 w-px bg-gray-300 mx-2" />

        {/* Zoom */}
        <button onClick={() => setScale(s => Math.max(0.5, s - 0.2))} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg" title="Zoom Out">
          <ZoomOut className="w-5 h-5" />
        </button>
        <span className="text-sm min-w-[50px] text-center">{Math.round(scale * 100)}%</span>
        <button onClick={() => setScale(s => Math.min(3, s + 0.2))} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg" title="Zoom In">
          <ZoomIn className="w-5 h-5" />
        </button>

        <button onClick={() => setRotation(r => (r + 90) % 360)} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg" title="Rotate">
          <RotateCw className="w-5 h-5" />
        </button>

        <div className="h-6 w-px bg-gray-300 mx-2" />

        {/* Tools */}
        <div className="relative">
          <button
            onClick={() => setShowColorPicker(!showColorPicker)}
            className={`p-2 rounded-lg flex items-center gap-1 ${highlightMode ? 'bg-yellow-200' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}
            title="Highlight Tool"
          >
            <Highlighter className="w-5 h-5" style={{ color: selectedColor.color }} />
            <ChevronDown className="w-3 h-3" />
          </button>
          
          {showColorPicker && (
            <div className={`absolute top-full mt-2 left-0 ${theme.card} rounded-xl shadow-xl border p-3 z-50 w-64`}>
              <p className="text-sm font-medium mb-2">Select Highlight Color</p>
              <div className="grid grid-cols-6 gap-2">
                {HIGHLIGHT_COLORS.map(color => (
                  <button
                    key={color.name}
                    onClick={() => { setSelectedColor(color); setHighlightMode(true); setShowColorPicker(false); }}
                    className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${selectedColor.name === color.name ? 'ring-2 ring-offset-2 ring-indigo-500' : ''}`}
                    style={{ backgroundColor: color.color }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <button onClick={addBookmark} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg" title="Add Bookmark">
          <BookmarkPlus className="w-5 h-5" />
        </button>

        <button onClick={() => setShowNoteModal(true)} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg" title="Add Note">
          <StickyNote className="w-5 h-5" />
        </button>

        <div className="h-6 w-px bg-gray-300 mx-2" />

        {/* Search */}
        <button onClick={() => setShowSearch(!showSearch)} className={`p-2 rounded-lg ${showSearch ? 'bg-indigo-100 text-indigo-600' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`} title="Search">
          <Search className="w-5 h-5" />
        </button>

        <button onClick={() => setSidebar(!showSidebar)} className={`p-2 rounded-lg ${showSidebar ? 'bg-indigo-100 text-indigo-600' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`} title="Toggle Sidebar">
          <List className="w-5 h-5" />
        </button>

        <div className="flex-1" />

        {/* Reading Timer */}
        <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-lg">
          <Clock className="w-4 h-4" />
          <span className="font-mono text-sm">{formatTime(sessionTime)}</span>
        </div>

        {/* Export */}
        <div className="relative">
          <button onClick={() => setShowExportMenu(!showExportMenu)} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg flex items-center gap-1" title="Export">
            <Download className="w-5 h-5" />
            <ChevronDown className="w-3 h-3" />
          </button>
          
          {showExportMenu && (
            <div className={`absolute top-full mt-2 right-0 ${theme.card} rounded-xl shadow-xl border py-2 z-50 min-w-[200px]`}>
              <button
                onClick={() => { exportHighlightsAsDoc(pdfDoc); setShowExportMenu(false); }}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
              >
                <Highlighter className="w-4 h-4" />
                Export Highlights as DOC
              </button>
              <button
                onClick={() => { exportNotesAsDoc(pdfDoc); setShowExportMenu(false); }}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
              >
                <StickyNote className="w-4 h-4" />
                Export Notes as DOC
              </button>
            </div>
          )}
        </div>

        <button onClick={handlePrint} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg" title="Print">
          <Printer className="w-5 h-5" />
        </button>

        <button onClick={toggleFullscreen} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg" title="Fullscreen">
          {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
        </button>
      </div>

      {/* Search Bar */}
      {showSearch && (
        <div className={`${theme.card} border-b px-4 py-3 flex items-center gap-3`}>
          <Search className="w-5 h-5 opacity-50" />
          <input
            type="text"
            placeholder="Search in document..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1 bg-transparent outline-none"
            autoFocus
          />
          <button onClick={handleSearch} className="px-4 py-1 bg-indigo-500 text-white rounded-lg">
            Search
          </button>
          {searchResults.length > 0 && (
            <span className="text-sm opacity-70">
              Found in {searchResults.length} page(s)
            </span>
          )}
          <button onClick={() => { setShowSearch(false); setSearchResults([]); }} className="p-1">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        {showSidebar && (
          <div className={`w-80 ${theme.card} border-r flex flex-col`}>
            {/* Tabs */}
            <div className="flex border-b">
              {[
                { id: 'highlights', icon: Highlighter, label: 'Highlights' },
                { id: 'bookmarks', icon: BookmarkPlus, label: 'Bookmarks' },
                { id: 'notes', icon: StickyNote, label: 'Notes' },
                { id: 'thumbnails', icon: Grid3X3, label: 'Pages' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setSidebarTab(tab.id as typeof sidebarTab)}
                  className={`flex-1 p-3 flex flex-col items-center gap-1 text-xs ${sidebarTab === tab.id ? 'border-b-2 border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : ''}`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-3">
              {sidebarTab === 'highlights' && (
                <div className="space-y-2">
                  {pdfDoc.highlights.length === 0 ? (
                    <p className="text-center opacity-50 py-8">No highlights yet. Select text and click the highlight button.</p>
                  ) : (
                    pdfDoc.highlights.map(h => (
                      <div key={h.id} className="p-3 rounded-lg border-l-4" style={{ borderColor: h.color, backgroundColor: h.color + '20' }}>
                        <p className="text-sm line-clamp-3">"{h.text}"</p>
                        <div className="flex justify-between items-center mt-2">
                          <button onClick={() => goToPage(h.pageNumber)} className="text-xs text-indigo-500">
                            Page {h.pageNumber}
                          </button>
                          <button onClick={() => deleteHighlight(h.id)} className="p-1 hover:bg-red-100 rounded">
                            <Trash2 className="w-3 h-3 text-red-500" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {sidebarTab === 'bookmarks' && (
                <div className="space-y-2">
                  {pdfDoc.bookmarks.length === 0 ? (
                    <p className="text-center opacity-50 py-8">No bookmarks yet</p>
                  ) : (
                    pdfDoc.bookmarks.map(b => (
                      <div key={b.id} className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200">
                        <p className="font-medium">{b.title}</p>
                        <div className="flex justify-between items-center mt-2">
                          <button onClick={() => goToPage(b.pageNumber)} className="text-xs text-indigo-500">
                            Go to page {b.pageNumber}
                          </button>
                          <button onClick={() => deleteBookmark(b.id)} className="p-1 hover:bg-red-100 rounded">
                            <Trash2 className="w-3 h-3 text-red-500" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {sidebarTab === 'notes' && (
                <div className="space-y-2">
                  {pdfDoc.notes.length === 0 ? (
                    <p className="text-center opacity-50 py-8">No notes yet</p>
                  ) : (
                    pdfDoc.notes.map(n => (
                      <div key={n.id} className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200">
                        <p className="text-sm">{n.content}</p>
                        <div className="flex justify-between items-center mt-2">
                          <button onClick={() => goToPage(n.pageNumber)} className="text-xs text-indigo-500">
                            Page {n.pageNumber}
                          </button>
                          <button onClick={() => deleteNote(n.id)} className="p-1 hover:bg-red-100 rounded">
                            <Trash2 className="w-3 h-3 text-red-500" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {sidebarTab === 'thumbnails' && (
                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => goToPage(page)}
                      className={`p-2 rounded-lg border text-center ${currentPage === page ? 'ring-2 ring-indigo-500 bg-indigo-50' : 'hover:bg-gray-100'}`}
                    >
                      <div className="w-full aspect-[3/4] bg-gray-200 rounded mb-1 flex items-center justify-center">
                        <FileText className="w-6 h-6 opacity-30" />
                      </div>
                      <span className="text-xs">Page {page}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Font Info */}
            {fontInfo.length > 0 && (
              <div className={`p-3 border-t ${theme.card}`}>
                <div className="flex items-center gap-2 mb-2">
                  <Type className="w-4 h-4" />
                  <span className="text-sm font-medium">Detected Fonts</span>
                </div>
                <div className="text-xs space-y-1 max-h-24 overflow-y-auto">
                  {fontInfo.slice(0, 5).map((font, i) => (
                    <div key={i} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded truncate" title={font}>
                      {font}
                    </div>
                  ))}
                  {fontInfo.length > 5 && (
                    <div className="text-center opacity-50">+{fontInfo.length - 5} more</div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 overflow-auto flex items-start justify-center p-4 bg-gray-600">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-white">
                <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p>Loading PDF...</p>
              </div>
            </div>
          ) : (
            <div className="relative shadow-2xl">
              <canvas ref={canvasRef} className="bg-white" />
              
              {/* Text selection overlay */}
              <div
                className="absolute inset-0 select-text cursor-text"
                style={{ userSelect: 'text' }}
              >
                <div className="opacity-0 whitespace-pre-wrap p-4" style={{ fontSize: `${14 * scale}px` }}>
                  {textContent}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Selection Popup */}
      {selectedText && selectionPosition && (
        <div
          className="fixed z-50 bg-white rounded-lg shadow-xl border p-2 flex gap-1"
          style={{ left: selectionPosition.x, top: selectionPosition.y, transform: 'translate(-50%, -100%)' }}
        >
          <button
            onClick={addHighlight}
            className="p-2 hover:bg-yellow-100 rounded-lg flex items-center gap-1"
            style={{ backgroundColor: selectedColor.color + '40' }}
          >
            <Highlighter className="w-4 h-4" style={{ color: selectedColor.color }} />
            <span className="text-sm">Highlight</span>
          </button>
        </div>
      )}

      {/* Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className={`${theme.card} rounded-xl p-6 w-full max-w-md m-4`}>
            <h3 className="text-lg font-semibold mb-4">Add Note - Page {currentPage}</h3>
            <textarea
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Write your note here..."
              className="w-full h-32 p-3 border rounded-lg bg-transparent resize-none"
              autoFocus
            />
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowNoteModal(false)} className="px-4 py-2 hover:bg-gray-100 rounded-lg">
                Cancel
              </button>
              <button onClick={addNote} className="px-4 py-2 bg-indigo-500 text-white rounded-lg">
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className={`absolute bottom-4 left-1/2 -translate-x-1/2 ${theme.card} rounded-lg shadow-xl border p-3 flex gap-2`}>
          {searchResults.map((r, i) => (
            <button
              key={i}
              onClick={() => goToPage(r.page)}
              className={`px-3 py-1 rounded ${r.page === currentPage ? 'bg-indigo-500 text-white' : 'hover:bg-gray-100'}`}
            >
              P{r.page} ({r.matches})
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
