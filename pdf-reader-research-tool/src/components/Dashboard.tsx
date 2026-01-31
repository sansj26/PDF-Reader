import React, { useState, useEffect } from 'react';
import { PDFDocument, UserSettings } from '../types';
import { 
  FileText, Clock, Calendar, BookOpen, Settings, 
  Upload, Trash2, Search, BarChart3, Moon, Sun,
  Eye, CheckCircle, Timer, TrendingUp, HelpCircle, X
} from 'lucide-react';

interface DashboardProps {
  documents: PDFDocument[];
  settings: UserSettings;
  onOpenDocument: (doc: PDFDocument) => void;
  onUploadDocument: (file: File) => void;
  onDeleteDocument: (id: string) => void;
  onSettingsChange: (settings: UserSettings) => void;
  totalReadingTime: number;
}

export const Dashboard: React.FC<DashboardProps> = ({
  documents,
  settings,
  onOpenDocument,
  onUploadDocument,
  onDeleteDocument,
  onSettingsChange,
  totalReadingTime,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'progress'>('date');
  const [dragOver, setDragOver] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getProgress = (doc: PDFDocument) => {
    if (doc.totalPages === 0) return 0;
    return Math.round((doc.currentPage / doc.totalPages) * 100);
  };

  const filteredDocs = documents
    .filter(doc => doc.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'date') return b.lastOpened.getTime() - a.lastOpened.getTime();
      return getProgress(b) - getProgress(a);
    });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    const pdfFile = files.find(f => f.type === 'application/pdf');
    if (pdfFile) onUploadDocument(pdfFile);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      onUploadDocument(file);
    }
  };

  const themeStyles = {
    light: 'bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100',
    dark: 'bg-gradient-to-br from-gray-900 via-slate-900 to-zinc-900',
    sepia: 'bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-100',
  };

  const cardStyles = {
    light: 'bg-white border-gray-200 text-gray-800',
    dark: 'bg-gray-800 border-gray-700 text-gray-100',
    sepia: 'bg-amber-50 border-amber-200 text-amber-900',
  };

  return (
    <div className={`min-h-screen ${themeStyles[settings.theme]} p-6`}>
      {/* Header */}
      <header className={`rounded-2xl ${cardStyles[settings.theme]} border p-6 mb-6 shadow-lg`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">ScholarPDF</h1>
              <p className="text-sm opacity-70">Academic Research PDF Reader</p>
            </div>
          </div>
          
          {settings.showClock && (
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="flex items-center gap-2 text-2xl font-mono">
                  <Clock className="w-5 h-5" />
                  {currentTime.toLocaleTimeString()}
                </div>
                <div className="text-xs opacity-70">
                  {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
              </div>
              <div className="text-center border-l pl-6">
                <div className="flex items-center gap-2 text-xl font-semibold">
                  <Timer className="w-5 h-5 text-green-500" />
                  {formatTime(totalReadingTime)}
                </div>
                <div className="text-xs opacity-70">Total Reading Time</div>
              </div>
            </div>
          )}

          <button
            onClick={() => setShowHelp(!showHelp)}
            className="p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title="Help & Tips"
          >
            <HelpCircle className="w-6 h-6" />
          </button>
          
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <Settings className="w-6 h-6" />
          </button>
        </div>
        
        {/* Help Panel */}
        {showHelp && (
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 relative">
            <button onClick={() => setShowHelp(false)} className="absolute top-6 right-0 p-1">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-indigo-500" />
              Quick Tips for Researchers
            </h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <strong>📝 Highlighting:</strong> Select text in the PDF and click the highlight button to mark important passages.
              </div>
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <strong>📥 Export:</strong> Download all your highlights as a DOC file for easy reference in your papers.
              </div>
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <strong>🔖 Bookmarks:</strong> Add bookmarks to quickly jump to important sections of your documents.
              </div>
              <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <strong>⏱️ Time Tracking:</strong> Monitor your study time to ensure productive research sessions.
              </div>
            </div>
            <div className="mt-4 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
              <strong>⌨️ Keyboard Shortcuts:</strong> Use ← → for navigation, +/- for zoom, Ctrl+F for search, Esc to close panels.
            </div>
          </div>
        )}

        {/* Settings Panel */}
        {showSettings && (
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold mb-4">Dashboard Settings</h3>
            <div className="flex flex-wrap gap-6">
              <div>
                <label className="text-sm opacity-70 block mb-2">Theme</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => onSettingsChange({ ...settings, theme: 'light' })}
                    className={`p-2 rounded-lg border ${settings.theme === 'light' ? 'ring-2 ring-indigo-500' : ''}`}
                  >
                    <Sun className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => onSettingsChange({ ...settings, theme: 'dark' })}
                    className={`p-2 rounded-lg border ${settings.theme === 'dark' ? 'ring-2 ring-indigo-500' : ''}`}
                  >
                    <Moon className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => onSettingsChange({ ...settings, theme: 'sepia' })}
                    className={`p-2 rounded-lg border bg-amber-100 ${settings.theme === 'sepia' ? 'ring-2 ring-indigo-500' : ''}`}
                  >
                    <Eye className="w-5 h-5 text-amber-700" />
                  </button>
                </div>
              </div>
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.showClock}
                    onChange={(e) => onSettingsChange({ ...settings, showClock: e.target.checked })}
                    className="w-4 h-4 rounded"
                  />
                  <span>Show Clock & Timer</span>
                </label>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className={`${cardStyles[settings.theme]} rounded-xl border p-4 shadow-md`}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold">{documents.length}</div>
              <div className="text-xs opacity-70">Total PDFs</div>
            </div>
          </div>
        </div>
        <div className={`${cardStyles[settings.theme]} rounded-xl border p-4 shadow-md`}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold">
                {documents.filter(d => getProgress(d) === 100).length}
              </div>
              <div className="text-xs opacity-70">Completed</div>
            </div>
          </div>
        </div>
        <div className={`${cardStyles[settings.theme]} rounded-xl border p-4 shadow-md`}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold">
                {documents.reduce((sum, d) => sum + d.highlights.length, 0)}
              </div>
              <div className="text-xs opacity-70">Highlights</div>
            </div>
          </div>
        </div>
        <div className={`${cardStyles[settings.theme]} rounded-xl border p-4 shadow-md`}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-lg">
              <BarChart3 className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <div className="text-2xl font-bold">
                {documents.reduce((sum, d) => sum + d.totalPages, 0)}
              </div>
              <div className="text-xs opacity-70">Total Pages</div>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Sort */}
      <div className={`${cardStyles[settings.theme]} rounded-xl border p-4 mb-6 shadow-md`}>
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 opacity-50" />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border bg-transparent focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'name' | 'date' | 'progress')}
              className="px-4 py-2 rounded-lg border bg-transparent"
            >
              <option value="date">Sort by Date</option>
              <option value="name">Sort by Name</option>
              <option value="progress">Sort by Progress</option>
            </select>
          </div>
        </div>
      </div>

      {/* Upload Area */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        className={`${cardStyles[settings.theme]} rounded-xl border-2 border-dashed p-8 mb-6 text-center transition-all cursor-pointer
          ${dragOver ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'hover:border-indigo-400'}`}
      >
        <input
          type="file"
          accept=".pdf"
          onChange={handleFileInput}
          className="hidden"
          id="pdf-upload"
        />
        <label htmlFor="pdf-upload" className="cursor-pointer">
          <Upload className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">Drop PDF here or click to upload</p>
          <p className="text-sm opacity-70 mt-1">
            Supports: English, Hindi, Tamil, Kannada, Malayalam, Telugu
          </p>
        </label>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.map(doc => (
          <div
            key={doc.id}
            className={`${cardStyles[settings.theme]} rounded-xl border p-4 shadow-md hover:shadow-lg transition-all group`}
          >
            <div className="flex items-start gap-3">
              <div className="p-3 bg-gradient-to-br from-red-400 to-red-600 rounded-lg">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate" title={doc.name}>{doc.name}</h3>
                <div className="flex items-center gap-2 text-sm opacity-70 mt-1">
                  <Calendar className="w-4 h-4" />
                  <span>{doc.lastOpened.toLocaleDateString()}</span>
                </div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); onDeleteDocument(doc.id); }}
                className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-100 rounded-lg transition-all"
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1">
                <span>Page {doc.currentPage} of {doc.totalPages}</span>
                <span className={getProgress(doc) === 100 ? 'text-green-500 font-medium' : ''}>
                  {getProgress(doc)}%
                  {getProgress(doc) === 100 && ' ✓'}
                </span>
              </div>
              <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${getProgress(doc) === 100 ? 'bg-green-500' : 'bg-indigo-500'}`}
                  style={{ width: `${getProgress(doc)}%` }}
                />
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-4 mt-3 text-sm opacity-70">
              <span>📝 {doc.highlights.length} highlights</span>
              <span>🔖 {doc.bookmarks.length} bookmarks</span>
            </div>

            {/* Open Button */}
            <button
              onClick={() => onOpenDocument(doc)}
              className="w-full mt-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg font-medium hover:from-indigo-600 hover:to-purple-700 transition-all"
            >
              {doc.currentPage > 1 ? 'Continue Reading' : 'Open PDF'}
            </button>
          </div>
        ))}
      </div>

      {filteredDocs.length === 0 && (
        <div className={`${cardStyles[settings.theme]} rounded-xl border p-12 text-center`}>
          <FileText className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No documents found</p>
          <p className="opacity-70">Upload a PDF to get started with your research</p>
        </div>
      )}
    </div>
  );
};
