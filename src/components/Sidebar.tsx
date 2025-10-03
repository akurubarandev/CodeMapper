'use client';

import { useState } from 'react';
import { 
  FileText, 
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { useDataStore } from '@/hooks/useDataStore';
import { SupportedFormat } from '@/types';

export function Sidebar() {
  const [expandedSections, setExpandedSections] = useState({
    format: true,
  });

  const { data, setFormat } = useDataStore();

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const formats: { value: SupportedFormat; label: string; icon: React.ReactNode }[] = [
    { value: 'json', label: 'JSON', icon: <FileText size={16} /> },
    { value: 'yaml', label: 'YAML', icon: <FileText size={16} /> },
    { value: 'xml', label: 'XML', icon: <FileText size={16} /> },
    { value: 'csv', label: 'CSV', icon: <FileText size={16} /> },
    { value: 'toml', label: 'TOML', icon: <FileText size={16} /> },
    { value: 'protobuf', label: 'Protobuf', icon: <FileText size={16} /> },
    { value: 'avro', label: 'Avro', icon: <FileText size={16} /> },
  ];

  return (
    <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-neutral-dark dark:text-white">Tools & Settings</h2>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {/* Format Selection */}
        <div className="border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => toggleSection('format')}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <span className="font-medium text-neutral-dark dark:text-white">Data Format</span>
            {expandedSections.format ? <ChevronDown size={16} className="text-gray-500 dark:text-gray-400" /> : <ChevronRight size={16} className="text-gray-500 dark:text-gray-400" />}
          </button>
          
          {expandedSections.format && (
            <div className="px-4 pb-3 space-y-1">
              {formats.map((format) => (
                <button
                  key={format.value}
                  onClick={() => setFormat(format.value)}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-md text-left transition-colors duration-200 ${
                    data.format === format.value
                      ? 'bg-primary text-white'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {format.icon}
                  <span>{format.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Data Info */}
        <div className="p-4">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Data Info</h3>
          <div className="space-y-1 text-xs text-gray-600 dark:text-gray-300">
            <div>Format: <span className="font-medium">{data.format.toUpperCase()}</span></div>
            <div>Valid: <span className={`font-medium ${data.isValid ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {data.isValid ? 'Yes' : 'No'}
            </span></div>
            {data.error && (
              <div className="text-red-600 dark:text-red-400 mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded text-xs">
                {data.error}
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
