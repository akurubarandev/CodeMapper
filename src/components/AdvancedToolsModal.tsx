'use client';

import { useState } from 'react';
import { X, Copy, Download } from 'lucide-react';
import { AdvancedUtils } from '@/utils/advancedUtils';
import { useDataStore } from '@/hooks/useDataStore';
import toast from 'react-hot-toast';

interface AdvancedToolsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AdvancedToolsModal({ isOpen, onClose }: AdvancedToolsModalProps) {
  const [activeTab, setActiveTab] = useState<'jwt' | 'jsonpath' | 'jq' | 'randomize'>('jwt');
  const [jwtToken, setJwtToken] = useState('');
  const [jsonPathQuery, setJsonPathQuery] = useState('$');
  const [jqQuery, setJqQuery] = useState('.');
  const [randomizeOptions, setRandomizeOptions] = useState({
    preserveStructure: true,
    stringLength: 10,
    numberRange: [0, 100] as [number, number],
    arrayLength: 5,
  });
  const [results, setResults] = useState<any>(null);

  const { data } = useDataStore();

  const tabs = [
    { id: 'jwt', label: 'JWT Decoder', icon: '🔐' },
    { id: 'jsonpath', label: 'JSONPath', icon: '🔍' },
    { id: 'jq', label: 'jq Query', icon: '⚡' },
    { id: 'randomize', label: 'Randomize', icon: '🎲' },
  ] as const;

  const handleJWTDecode = () => {
    if (!jwtToken.trim()) {
      toast.error('Please enter a JWT token');
      return;
    }

    try {
      const result = AdvancedUtils.decodeJWT(jwtToken);
      setResults(result);
      toast.success('JWT decoded successfully');
    } catch (error) {
      toast.error(`JWT decode failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleJSONPathQuery = async () => {
    if (!data.parsedData) {
      toast.error('No data available for JSONPath query');
      return;
    }

    try {
      const result = await AdvancedUtils.queryJSONPath(data.parsedData, jsonPathQuery);
      setResults(result);
      toast.success(`Found ${result.length} results`);
    } catch (error) {
      toast.error(`JSONPath query failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleJQQuery = () => {
    if (!data.parsedData) {
      toast.error('No data available for jq query');
      return;
    }

    try {
      const result = AdvancedUtils.executeJQ(data.parsedData, jqQuery);
      setResults(result);
      toast.success('jq query executed successfully');
    } catch (error) {
      toast.error(`jq query failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleRandomize = () => {
    if (!data.parsedData) {
      toast.error('No data available to randomize');
      return;
    }

    try {
      const result = AdvancedUtils.randomizeData(data.parsedData, randomizeOptions);
      setResults(result);
      toast.success('Data randomized successfully');
    } catch (error) {
      toast.error(`Randomization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleCopyResults = () => {
    if (results) {
      navigator.clipboard.writeText(JSON.stringify(results, null, 2));
      toast.success('Results copied to clipboard');
    }
  };

  const handleDownloadResults = () => {
    if (results) {
      const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `advanced-tools-result-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Results downloaded');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-neutral-dark">Advanced Tools</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Tools Panel */}
          <div className="w-1/3 border-r border-gray-200 flex flex-col">
            {/* Tab Navigation */}
            <div className="border-b border-gray-200">
              <nav className="flex">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 px-4 py-3 text-sm font-medium text-center ${
                      activeTab === tab.id
                        ? 'bg-primary text-white'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex flex-col items-center space-y-1">
                      <span className="text-lg">{tab.icon}</span>
                      <span>{tab.label}</span>
                    </div>
                  </button>
                ))}
              </nav>
            </div>

            {/* Tool Content */}
            <div className="flex-1 p-6 overflow-y-auto">
              {activeTab === 'jwt' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      JWT Token
                    </label>
                    <textarea
                      value={jwtToken}
                      onChange={(e) => setJwtToken(e.target.value)}
                      placeholder="Enter JWT token..."
                      className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                    />
                  </div>
                  <button
                    onClick={handleJWTDecode}
                    className="w-full btn-primary"
                  >
                    Decode JWT
                  </button>
                </div>
              )}

              {activeTab === 'jsonpath' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      JSONPath Query
                    </label>
                    <input
                      type="text"
                      value={jsonPathQuery}
                      onChange={(e) => setJsonPathQuery(e.target.value)}
                      placeholder="e.g., $.users[*].name"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                    />
                  </div>
                  <div className="text-xs text-gray-500">
                    <p>Examples:</p>
                    <ul className="list-disc list-inside space-y-1 mt-1">
                      <li>$ - Root element</li>
                      <li>$.users[*].name - All user names</li>
                      <li>$..price - All prices recursively</li>
                    </ul>
                  </div>
                  <button
                    onClick={handleJSONPathQuery}
                    className="w-full btn-primary"
                  >
                    Execute Query
                  </button>
                </div>
              )}

              {activeTab === 'jq' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      jq Query
                    </label>
                    <input
                      type="text"
                      value={jqQuery}
                      onChange={(e) => setJqQuery(e.target.value)}
                      placeholder="e.g., .users[] | select(.age > 18)"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                    />
                  </div>
                  <div className="text-xs text-gray-500">
                    <p>Examples:</p>
                    <ul className="list-disc list-inside space-y-1 mt-1">
                      <li>. - Identity</li>
                      <li>.users[] - All users</li>
                      <li>keys - Object keys</li>
                    </ul>
                  </div>
                  <button
                    onClick={handleJQQuery}
                    className="w-full btn-primary"
                  >
                    Execute Query
                  </button>
                </div>
              )}

              {activeTab === 'randomize' && (
                <div className="space-y-4">
                  <div>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={randomizeOptions.preserveStructure}
                        onChange={(e) => setRandomizeOptions(prev => ({ ...prev, preserveStructure: e.target.checked }))}
                      />
                      <span className="text-sm text-gray-700">Preserve structure</span>
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      String Length
                    </label>
                    <input
                      type="number"
                      value={randomizeOptions.stringLength}
                      onChange={(e) => setRandomizeOptions(prev => ({ ...prev, stringLength: parseInt(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Number Range
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="number"
                        value={randomizeOptions.numberRange[0]}
                        onChange={(e) => setRandomizeOptions(prev => ({ 
                          ...prev, 
                          numberRange: [parseInt(e.target.value), prev.numberRange[1]] 
                        }))}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="Min"
                      />
                      <input
                        type="number"
                        value={randomizeOptions.numberRange[1]}
                        onChange={(e) => setRandomizeOptions(prev => ({ 
                          ...prev, 
                          numberRange: [prev.numberRange[0], parseInt(e.target.value)] 
                        }))}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="Max"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleRandomize}
                    className="w-full btn-primary"
                  >
                    Randomize Data
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Results Panel */}
          <div className="flex-1 flex flex-col">
            <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-700">Results</h3>
              {results && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleCopyResults}
                    className="p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    title="Copy results"
                  >
                    <Copy size={16} />
                  </button>
                  <button
                    onClick={handleDownloadResults}
                    className="p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    title="Download results"
                  >
                    <Download size={16} />
                  </button>
                </div>
              )}
            </div>
            <div className="flex-1 overflow-auto">
              {results ? (
                <pre className="p-4 text-sm font-mono bg-gray-50 h-full overflow-auto">
                  <code>{JSON.stringify(results, null, 2)}</code>
                </pre>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <div className="text-lg font-medium mb-2">No results</div>
                    <div className="text-sm">Use the tools on the left to generate results</div>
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
