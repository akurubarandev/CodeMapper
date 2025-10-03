'use client';

import { useState } from 'react';
import { X, Play, Copy, Download } from 'lucide-react';
import { AdvancedUtils } from '@/utils/advancedUtils';
import { useDataStore } from '@/hooks/useDataStore';
import toast from 'react-hot-toast';

interface JqQueryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function JqQueryModal({ isOpen, onClose }: JqQueryModalProps) {
  const [query, setQuery] = useState('.');
  const [result, setResult] = useState<any>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const { data } = useDataStore();

  const exampleQueries = [
    { label: 'Identity (return all)', query: '.' },
    { label: 'Array elements', query: '.[]' },
    { label: 'Object keys', query: 'keys' },
    { label: 'Object values', query: 'values' },
    { label: 'Select with condition', query: '.[] | select(.name)' },
    { label: 'Map transformation', query: '.[] | {name: .name, type: .type}' },
    { label: 'Group by field', query: 'group_by(.type)' },
    { label: 'Sort by field', query: 'sort_by(.name)' },
  ];

  const executeQuery = async () => {
    if (!data.parsedData) {
      toast.error('No data available for jq query');
      return;
    }

    setIsExecuting(true);
    try {
      const queryResult = AdvancedUtils.executeJQ(data.parsedData, query);
      setResult(queryResult);
      toast.success('Query executed successfully');
    } catch (error) {
      toast.error(`Query failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setResult(null);
    } finally {
      setIsExecuting(false);
    }
  };

  const copyResult = () => {
    if (result) {
      navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      toast.success('Result copied to clipboard');
    }
  };

  const downloadResult = () => {
    if (result) {
      const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `jq-result-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Result downloaded');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-neutral-dark">jq Query Tool</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Query Panel */}
          <div className="w-1/2 border-r border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <h3 className="text-sm font-medium text-gray-700 mb-2">jq Query</h3>
              <div className="text-xs text-gray-500 mb-3">
                Enter a jq query to transform your JSON data. jq is a lightweight and flexible command-line JSON processor.
              </div>
            </div>
            
            <div className="flex-1 p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Query Expression
                </label>
                <textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Enter jq query (e.g., .users[] | select(.age > 18))"
                  className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Example Queries
                </label>
                <div className="space-y-2">
                  {exampleQueries.map((example, index) => (
                    <button
                      key={index}
                      onClick={() => setQuery(example.query)}
                      className="w-full text-left p-2 rounded-md hover:bg-gray-100 text-sm transition-colors duration-200"
                    >
                      <div className="font-medium text-gray-900">{example.label}</div>
                      <div className="text-gray-600 font-mono">{example.query}</div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={executeQuery}
                disabled={isExecuting || !data.parsedData}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isExecuting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Executing...</span>
                  </>
                ) : (
                  <>
                    <Play size={16} />
                    <span>Execute Query</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Panel */}
          <div className="w-1/2 flex flex-col">
            <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-700">Query Results</h3>
              {result && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={copyResult}
                    className="p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    title="Copy result"
                  >
                    <Copy size={16} />
                  </button>
                  <button
                    onClick={downloadResult}
                    className="p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    title="Download result"
                  >
                    <Download size={16} />
                  </button>
                </div>
              )}
            </div>
            
            <div className="flex-1 overflow-auto">
              {result ? (
                <pre className="p-4 text-sm font-mono bg-gray-50 h-full overflow-auto">
                  <code>{JSON.stringify(result, null, 2)}</code>
                </pre>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <div className="text-lg font-medium mb-2">No results</div>
                    <div className="text-sm">Execute a query to see results here</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
