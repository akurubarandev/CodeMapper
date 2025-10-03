'use client';

import { useState } from 'react';
import { X, Settings, Palette, FontSize, Eye, EyeOff, Monitor, Moon, Sun } from 'lucide-react';
import { useDataStore } from '@/hooks/useDataStore';
import { useTheme } from '@/hooks/useTheme';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { editor, updateEditor } = useDataStore();
  const { isDarkMode, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'appearance' | 'editor' | 'general'>('appearance');

  if (!isOpen) return null;

  const handleFontSizeChange = (size: number) => {
    updateEditor({ fontSize: size });
  };

  const handleWordWrapToggle = () => {
    updateEditor({ wordWrap: !editor.wordWrap });
  };

  const handleMinimapToggle = () => {
    updateEditor({ minimap: !editor.minimap });
  };

  const tabs = [
    { id: 'appearance', label: 'Appearance', icon: <Palette size={16} /> },
    { id: 'editor', label: 'Editor', icon: <FontSize size={16} /> },
    { id: 'general', label: 'General', icon: <Settings size={16} /> },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-6 py-3 text-sm font-medium transition-colors duration-200 ${
                activeTab === tab.id
                  ? 'text-primary border-b-2 border-primary bg-primary/5'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Theme</h3>
                <div className="space-y-3">
                  <button
                    onClick={toggleTheme}
                    className="flex items-center space-x-3 p-4 w-full rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                  >
                    <div className="p-2 rounded-md bg-gray-100 dark:bg-gray-600">
                      {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                    </div>
                    <div className="text-left">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Switch to {isDarkMode ? 'light' : 'dark'} theme
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'editor' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Editor Settings</h3>
                
                {/* Font Size */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Font Size
                  </label>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleFontSizeChange(Math.max(10, editor.fontSize - 1))}
                      className="p-2 rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      -
                    </button>
                    <span className="px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-md min-w-[60px] text-center">
                      {editor.fontSize}px
                    </span>
                    <button
                      onClick={() => handleFontSizeChange(Math.min(24, editor.fontSize + 1))}
                      className="p-2 rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Word Wrap */}
                <div className="mb-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">Word Wrap</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Wrap long lines in the editor
                      </div>
                    </div>
                    <button
                      onClick={handleWordWrapToggle}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                        editor.wordWrap ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                          editor.wordWrap ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Minimap */}
                <div className="mb-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">Minimap</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Show code minimap in editor
                      </div>
                    </div>
                    <button
                      onClick={handleMinimapToggle}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                        editor.minimap ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                          editor.minimap ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'general' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">General Settings</h3>
                
                <div className="space-y-4">
                  <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="font-medium text-gray-900 dark:text-white mb-2">About CodeMapper</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                      Version 1.0.0 - Privacy-first data visualization tool
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      Built with Next.js, React, and TypeScript by Kurubaran Anandhan
                    </div>
                  </div>

                  <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="font-medium text-gray-900 dark:text-white mb-2">Keyboard Shortcuts</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
                      <div><kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl+Z</kbd> Undo</div>
                      <div><kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl+Y</kbd> Redo</div>
                      <div><kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl+C</kbd> Copy</div>
                      <div><kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl+F</kbd> Format</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
