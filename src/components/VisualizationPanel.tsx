'use client';

import { ReactNode } from 'react';

interface VisualizationPanelProps {
  children: ReactNode;
}

export function VisualizationPanel({ children }: VisualizationPanelProps) {
  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-800">
      <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Visualization</h3>
      </div>
      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
