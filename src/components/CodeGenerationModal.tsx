'use client';

import { useState } from 'react';
import { X, Download, Copy } from 'lucide-react';
import { CodeGenerationType, CodeGenerationOptions } from '@/types';
import { CodeGenerator } from '@/utils/codeGenerator';
import { useDataStore } from '@/hooks/useDataStore';
import toast from 'react-hot-toast';

interface CodeGenerationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CodeGenerationModal({ isOpen, onClose }: CodeGenerationModalProps) {
  const [selectedType, setSelectedType] = useState<CodeGenerationType>('typescript');
  const [options, setOptions] = useState<CodeGenerationOptions>({
    type: 'typescript',
    includeComments: true,
    useInterfaces: true,
    exportDefault: false,
    namingConvention: 'camelCase',
  });
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  const { data } = useDataStore();

  const codeTypes: { value: CodeGenerationType; label: string; description: string }[] = [
    { value: 'typescript', label: 'TypeScript', description: 'Generate TypeScript interfaces' },
    { value: 'go', label: 'Go', description: 'Generate Go structs' },
    { value: 'rust', label: 'Rust', description: 'Generate Rust Serde structs' },
    { value: 'json-schema', description: 'JSON Schema', label: 'Generate JSON Schema' },
    { value: 'mock-data', label: 'Mock Data', description: 'Generate mock data' },
  ];

  const handleGenerate = async () => {
    if (!data.parsedData) {
      toast.error('No data available to generate code from');
      return;
    }

    setIsGenerating(true);
    try {
      const code = CodeGenerator.generate(data.parsedData, selectedType, options);
      setGeneratedCode(code);
      toast.success('Code generated successfully');
    } catch (error) {
      toast.error(`Generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedCode);
    toast.success('Code copied to clipboard');
  };

  const handleDownload = () => {
    const blob = new Blob([generatedCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `generated.${getFileExtension(selectedType)}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Code downloaded');
  };

  const getFileExtension = (type: CodeGenerationType): string => {
    switch (type) {
      case 'typescript': return 'ts';
      case 'go': return 'go';
      case 'rust': return 'rs';
      case 'json-schema': return 'json';
      case 'mock-data': return 'json';
      default: return 'txt';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-neutral-dark">Code Generation</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Configuration Panel */}
          <div className="w-1/3 border-r border-gray-200 p-6 overflow-y-auto">
            <div className="space-y-6">
              {/* Code Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Code Type
                </label>
                <div className="space-y-2">
                  {codeTypes.map((type) => (
                    <label key={type.value} className="flex items-start space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        name="codeType"
                        value={type.value}
                        checked={selectedType === type.value}
                        onChange={(e) => {
                          const newType = e.target.value as CodeGenerationType;
                          setSelectedType(newType);
                          setOptions(prev => ({ ...prev, type: newType }));
                        }}
                        className="mt-1"
                      />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{type.label}</div>
                        <div className="text-xs text-gray-500">{type.description}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Options */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Options
                </label>
                <div className="space-y-3">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={options.includeComments}
                      onChange={(e) => setOptions(prev => ({ ...prev, includeComments: e.target.checked }))}
                    />
                    <span className="text-sm text-gray-700">Include comments</span>
                  </label>

                  {selectedType === 'typescript' && (
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={options.useInterfaces}
                        onChange={(e) => setOptions(prev => ({ ...prev, useInterfaces: e.target.checked }))}
                      />
                      <span className="text-sm text-gray-700">Use interfaces</span>
                    </label>
                  )}

                  {selectedType === 'typescript' && (
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={options.exportDefault}
                        onChange={(e) => setOptions(prev => ({ ...prev, exportDefault: e.target.checked }))}
                      />
                      <span className="text-sm text-gray-700">Export default</span>
                    </label>
                  )}

                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Naming Convention</label>
                    <select
                      value={options.namingConvention}
                      onChange={(e) => setOptions(prev => ({ ...prev, namingConvention: e.target.value as any }))}
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="camelCase">camelCase</option>
                      <option value="snake_case">snake_case</option>
                      <option value="PascalCase">PascalCase</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={isGenerating || !data.parsedData}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? 'Generating...' : 'Generate Code'}
              </button>
            </div>
          </div>

          {/* Generated Code Panel */}
          <div className="flex-1 flex flex-col">
            <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-700">Generated Code</h3>
              {generatedCode && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleCopy}
                    className="p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    title="Copy code"
                  >
                    <Copy size={16} />
                  </button>
                  <button
                    onClick={handleDownload}
                    className="p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    title="Download code"
                  >
                    <Download size={16} />
                  </button>
                </div>
              )}
            </div>
            <div className="flex-1 overflow-auto">
              {generatedCode ? (
                <pre className="p-4 text-sm font-mono bg-gray-50 h-full overflow-auto">
                  <code>{generatedCode}</code>
                </pre>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <div className="text-lg font-medium mb-2">No code generated</div>
                    <div className="text-sm">Configure options and click "Generate Code"</div>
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
