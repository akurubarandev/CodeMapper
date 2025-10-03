'use client';

import { CheckCircle, AlertCircle, ArrowUp } from 'lucide-react';
import { useDataStore } from '@/hooks/useDataStore';

export function StatusBar() {
  const { data, isLoading } = useDataStore();

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 text-sm">
      <div className="flex items-center space-x-4">
        {/* Validation Status */}
        <div className="flex items-center space-x-2">
          {data.isValid ? (
            <>
              <CheckCircle size={16} className="text-green-600 dark:text-green-400" />
              <span className="text-green-600 dark:text-green-400 font-medium">Valid</span>
            </>
          ) : (
            <>
              <AlertCircle size={16} className="text-red-600 dark:text-red-400" />
              <span className="text-red-600 dark:text-red-400 font-medium">Invalid</span>
            </>
          )}
        </div>


        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-blue-600 dark:border-blue-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-gray-700 dark:text-gray-300">Processing...</span>
          </div>
        )}
      </div>

      <div className="flex items-center space-x-2">
        {/* Format Indicator */}
        <div className="flex items-center space-x-2">
          <ArrowUp size={16} className="text-gray-500 dark:text-gray-400" />
          <span className="text-gray-700 dark:text-gray-300 font-medium uppercase">{data.format}</span>
        </div>

        {/* Data Size Indicator */}
        {data.parsedData && (
          <div className="text-gray-500 dark:text-gray-400">
            {typeof data.parsedData === 'object' && Array.isArray(data.parsedData)
              ? `${data.parsedData.length} items`
              : typeof data.parsedData === 'object'
              ? `${Object.keys(data.parsedData).length} keys`
              : '1 value'
            }
          </div>
        )}
      </div>
    </div>
  );
}
