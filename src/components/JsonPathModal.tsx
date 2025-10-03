'use client';

import { useState } from 'react';
import { X, Copy, Download, Search } from 'lucide-react';
import { AdvancedUtils } from '@/utils/advancedUtils';
import { useDataStore } from '@/hooks/useDataStore';
import toast from 'react-hot-toast';

interface JsonPathModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function JsonPathModal({ isOpen, onClose }: JsonPathModalProps) {
  const [query, setQuery] = useState('$');
  const [result, setResult] = useState<any>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const { data } = useDataStore();

  const exampleQueries = [
    { label: 'Root element', query: '$' },
    { label: 'All elements', query: '$.*' },
    { label: 'Array elements', query: '$[*]' },
    { label: 'Nested property', query: '$.users[*].name' },
    { label: 'Filter by value', query: '$.users[?(@.age > 18)]' },
    { label: 'Array length', query: '$.users.length' },
    { label: 'First element', query: '$.users[0]' },
    { label: 'Last element', query: '$.users[-1]' },
  ];

  const executeQuery = async () => {
    if (!data.parsedData) {
      toast.error('No data available for JSONPath query');
      return;
    }

    setIsExecuting(true);
    try {
      const queryResult = await AdvancedUtils.queryJSONPath(data.parsedData, query);
      setResult(queryResult);
      toast.success(`Found ${queryResult.length} results`);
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
      a.download = `jsonpath-result-${Date.now()}.json`;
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
          <h2 className="text-xl font-bold text-neutral-dark">JSONPath Query Tool</h2>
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
              <h3 className="text-sm font-medium text-gray-700 mb-2">JSONPath Query</h3>
              <div className="text-xs text-gray-500 mb-3">
                JSONPath is a query language for JSON, similar to XPath for XML. Use it to extract specific parts of your JSON data.
              </div>
            </div>
            
            <div className="flex-1 p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Query Expression
                </label>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Enter JSONPath query (e.g., $.users[*].name)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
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
                    <Search size={16} />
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
                <div className="p-4 space-y-2">
                  {result.map((item: any, index: number) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-md border">
                      <div className="text-xs text-gray-500 mb-1">Path: {item.path}</div>
                      <div className="text-sm font-mono">{JSON.stringify(item.value, null, 2)}</div>
                      <div className="text-xs text-gray-400 mt-1">Type: {item.type}</div>
                    </div>
                  ))}
                </div>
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
