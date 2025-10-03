'use client';

import { useState } from 'react';
import { 
  FileText, 
  Download, 
  Share2, 
  Settings, 
  Moon, 
  Sun,
  Menu,
  X,
  Github
} from 'lucide-react';
import Link from 'next/link';
import { useDataStore } from '@/hooks/useDataStore';
import { useTheme } from '@/hooks/useTheme';
import { SettingsModal } from './SettingsModal';
import { LanguageSelector } from './LanguageSelector';
import { PDFExportUtils } from '@/utils/pdfExportUtils';

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { editor, updateEditor } = useDataStore();
  const { isDarkMode, toggleTheme } = useTheme();

  const handleThemeToggle = () => {
    toggleTheme();
    const newTheme = !isDarkMode ? 'dark' : 'light';
    updateEditor({ theme: newTheme });
  };

  const handleDownload = () => {
    const blob = new Blob([editor.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `data.${editor.language}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePDFExport = async () => {
    try {
      const visualizationElement = document.querySelector('[data-visualization]') as HTMLElement;
      if (visualizationElement) {
        await PDFExportUtils.exportToPDF(visualizationElement, {
          title: 'CodeMapper Visualization',
          includeMetadata: true,
          pageSize: 'A4',
          orientation: 'landscape',
        });
      } else {
        // Fallback to data export
        await PDFExportUtils.exportDataAsPDF(editor.content, {
          title: 'CodeMapper Data Export',
          format: editor.language as any,
          includeSchema: true,
        });
      }
    } catch (error) {
      console.error('PDF export failed:', error);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'CodeMapper Data',
        text: 'Check out this data visualization',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <button
          className="md:hidden p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-700 dark:text-gray-300"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        
         <Link href="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity duration-200">
           <FileText className="text-primary dark:text-white" size={24} />
           <h1 className="text-xl font-bold text-neutral-dark dark:text-white">CodeMapper</h1>
         </Link>
      </div>

      <div className="flex items-center space-x-2">
        <button
          onClick={handleDownload}
          className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-200 text-gray-700 dark:text-gray-300"
          title="Download data"
        >
          <Download size={18} />
        </button>
        
        <button
          onClick={handlePDFExport}
          className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-200 text-gray-700 dark:text-gray-300"
          title="Export as PDF"
        >
          <FileText size={18} />
        </button>
        
        <LanguageSelector />
        
        <button
          onClick={handleShare}
          className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-200 text-gray-700 dark:text-gray-300"
          title="Share"
        >
          <Share2 size={18} />
        </button>
        
        <button
          onClick={handleThemeToggle}
          className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-200 text-gray-700 dark:text-gray-300"
          title="Toggle theme"
        >
          {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        
        <button
          onClick={() => setIsSettingsOpen(true)}
          className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-200 text-gray-700 dark:text-gray-300"
          title="Settings"
        >
          <Settings size={18} />
        </button>
        
        <a
          href="https://github.com/akurubarandev/CodeMapper"
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-200 text-gray-700 dark:text-gray-300"
          title="GitHub"
        >
          <Github size={18} />
        </a>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="absolute top-full left-0 right-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-lg md:hidden">
          <div className="px-4 py-2 space-y-2">
            <button
              onClick={handleDownload}
              className="w-full flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-left text-gray-700 dark:text-gray-300"
            >
              <Download size={18} />
              <span>Download</span>
            </button>
            <button
              onClick={handleShare}
              className="w-full flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-left text-gray-700 dark:text-gray-300"
            >
              <Share2 size={18} />
              <span>Share</span>
            </button>
            <button
              onClick={handleThemeToggle}
              className="w-full flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-left text-gray-700 dark:text-gray-300"
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="w-full flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-left text-gray-700 dark:text-gray-300"
            >
              <Settings size={18} />
              <span>Settings</span>
            </button>
          </div>
        </div>
      )}

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
    </header>
  );
}
