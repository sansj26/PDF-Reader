import React from 'react';
import { BookOpen, Highlighter, Download, Clock, Search, Keyboard } from 'lucide-react';

interface WelcomeModalProps {
  onClose: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white rounded-t-2xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <BookOpen className="w-10 h-10" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Welcome to ScholarPDF</h1>
              <p className="opacity-90">Your Academic Research Companion</p>
            </div>
          </div>
          <p className="text-white/80">
            A powerful PDF reader designed specifically for students and researchers.
            Supports multiple languages including English, Hindi, Tamil, Kannada, Malayalam, and Telugu.
          </p>
        </div>

        {/* Features */}
        <div className="p-8">
          <h2 className="text-xl font-semibold mb-6">Key Features</h2>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex gap-3 p-4 bg-yellow-50 rounded-xl">
              <div className="p-2 bg-yellow-200 rounded-lg h-fit">
                <Highlighter className="w-5 h-5 text-yellow-700" />
              </div>
              <div>
                <h3 className="font-semibold">12 Highlight Colors</h3>
                <p className="text-sm text-gray-600">Categorize your reading with different colors for better organization</p>
              </div>
            </div>

            <div className="flex gap-3 p-4 bg-green-50 rounded-xl">
              <div className="p-2 bg-green-200 rounded-lg h-fit">
                <Download className="w-5 h-5 text-green-700" />
              </div>
              <div>
                <h3 className="font-semibold">Export Summaries</h3>
                <p className="text-sm text-gray-600">Download all highlights as a DOC file for easy reference</p>
              </div>
            </div>

            <div className="flex gap-3 p-4 bg-blue-50 rounded-xl">
              <div className="p-2 bg-blue-200 rounded-lg h-fit">
                <Clock className="w-5 h-5 text-blue-700" />
              </div>
              <div>
                <h3 className="font-semibold">Reading Tracker</h3>
                <p className="text-sm text-gray-600">Track your reading time and progress across all documents</p>
              </div>
            </div>

            <div className="flex gap-3 p-4 bg-purple-50 rounded-xl">
              <div className="p-2 bg-purple-200 rounded-lg h-fit">
                <Search className="w-5 h-5 text-purple-700" />
              </div>
              <div>
                <h3 className="font-semibold">Smart Search</h3>
                <p className="text-sm text-gray-600">Search across your entire document with instant results</p>
              </div>
            </div>
          </div>

          {/* Keyboard Shortcuts */}
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Keyboard className="w-5 h-5" />
              Keyboard Shortcuts
            </h2>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>Next Page</span>
                <kbd className="px-2 py-0.5 bg-gray-200 rounded">→</kbd>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>Previous Page</span>
                <kbd className="px-2 py-0.5 bg-gray-200 rounded">←</kbd>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>Zoom In</span>
                <kbd className="px-2 py-0.5 bg-gray-200 rounded">+</kbd>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>Zoom Out</span>
                <kbd className="px-2 py-0.5 bg-gray-200 rounded">-</kbd>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>Search</span>
                <kbd className="px-2 py-0.5 bg-gray-200 rounded">Ctrl+F</kbd>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>Fullscreen</span>
                <kbd className="px-2 py-0.5 bg-gray-200 rounded">F11</kbd>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="mt-8 p-4 bg-indigo-50 rounded-xl">
            <h3 className="font-semibold text-indigo-800 mb-2">💡 Pro Tips for Researchers</h3>
            <ul className="text-sm text-indigo-700 space-y-1">
              <li>• Use different highlight colors for different themes (e.g., yellow for definitions, green for key points)</li>
              <li>• Add bookmarks to quickly jump to important sections</li>
              <li>• Export your highlights before writing your thesis or paper</li>
              <li>• Use notes to add your own thoughts alongside the text</li>
            </ul>
          </div>

          <button
            onClick={onClose}
            className="w-full mt-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all"
          >
            Get Started
          </button>
        </div>
      </div>
    </div>
  );
};
