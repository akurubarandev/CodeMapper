'use client';

import { useState } from 'react';
import { TreePine, Network, Table, Settings, BarChart3, Box } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { VisualizationType } from '@/types';

interface ViewModeToggleProps {
  currentMode: VisualizationType;
  onModeChange: (mode: VisualizationType) => void;
}

export function ViewModeToggle({ 
  currentMode, 
  onModeChange
}: ViewModeToggleProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { isDarkMode, toggleTheme } = useTheme();

  const modes = [
    { id: 'tree', label: 'Tree', icon: <TreePine size={16} /> },
    { id: 'radial', label: 'Radial', icon: <Network size={16} /> },
    { id: 'force', label: 'Force', icon: <Network size={16} /> },
    { id: 'table', label: 'Table', icon: <Table size={16} /> },
    { id: 'sankey', label: 'Sankey', icon: <BarChart3 size={16} /> },
    { id: '3d', label: '3D', icon: <Box size={16} /> },
  ] as const;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-md text-sm font-medium text-gray-700 transition-colors duration-200"
      >
        {modes.find(m => m.id === currentMode)?.icon}
        <span>{modes.find(m => m.id === currentMode)?.label}</span>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 min-w-[120px]">
          {modes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => {
                onModeChange(mode.id);
                setIsOpen(false);
              }}
              className={`w-full flex items-center space-x-2 px-3 py-2 text-left hover:bg-gray-50 transition-colors duration-200 ${
                currentMode === mode.id ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
              }`}
            >
              {mode.icon}
              <span>{mode.label}</span>
              {currentMode === mode.id && (
                <svg className="w-4 h-4 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </button>
          ))}
          
          <div className="border-t border-gray-200">
            <button
              onClick={() => {
                toggleTheme();
                setIsOpen(false);
              }}
              className="w-full flex items-center space-x-2 px-3 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 text-gray-700 dark:text-gray-300"
            >
              <Settings size={16} />
              <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
              {isDarkMode && (
                <svg className="w-4 h-4 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
