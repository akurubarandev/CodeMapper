'use client';

import { 
  Undo, 
  Redo, 
  RotateCcw, 
  Download, 
  Upload,
  Copy,
  Eye,
  EyeOff,
  Wand2
} from 'lucide-react';
import { useDataStore } from '@/hooks/useDataStore';
import toast from 'react-hot-toast';

export function Toolbar() {
  const { 
    data, 
    editor, 
    visualization, 
    history, 
    historyIndex,
    undo, 
    redo, 
    reset,
    setRawData,
    updateVisualization 
  } = useDataStore();

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const handleUndo = () => {
    if (canUndo) {
      undo();
      toast.success('Undone');
    }
  };

  const handleRedo = () => {
    if (canRedo) {
      redo();
      toast.success('Redone');
    }
  };

  const handleReset = () => {
    reset();
    toast.success('Reset to default');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(editor.content);
    toast.success('Copied to clipboard');
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        // This would be handled by the data store
        toast.success(`File "${file.name}" loaded`);
      };
      reader.readAsText(file);
    }
  };

  const toggleLabels = () => {
    updateVisualization({ showLabels: !visualization.showLabels });
  };

  const handleBeautify = async () => {
    try {
      let formattedContent = '';
      
      switch (data.format) {
        case 'json':
          const parsed = JSON.parse(editor.content);
          formattedContent = JSON.stringify(parsed, null, 2);
          break;
        case 'yaml':
          try {
            const yaml = await import('js-yaml');
            const parsed = yaml.load(editor.content);
            formattedContent = yaml.dump(parsed, { 
              indent: 2, 
              lineWidth: -1,
              noRefs: true,
              sortKeys: false
            });
          } catch (yamlError) {
            throw new Error('YAML formatting not available');
          }
          break;
        case 'xml':
          // Simple XML formatting - basic indentation
          formattedContent = editor.content
            .replace(/></g, '>\n<')
            .split('\n')
            .map((line, index) => {
              const depth = (line.match(/</g) || []).length - (line.match(/\//g) || []).length;
              return '  '.repeat(Math.max(0, depth - 1)) + line.trim();
            })
            .join('\n');
          break;
        case 'csv':
          // CSV formatting - ensure proper spacing
          const lines = editor.content.split('\n');
          const maxLengths: number[] = [];
          
          lines.forEach(line => {
            const columns = line.split(',');
            columns.forEach((col, index) => {
              if (!maxLengths[index]) maxLengths[index] = 0;
              maxLengths[index] = Math.max(maxLengths[index], col.trim().length);
            });
          });
          
          formattedContent = lines.map(line => {
            return line.split(',')
              .map((col, index) => col.trim().padEnd(maxLengths[index]))
              .join(', ');
          }).join('\n');
          break;
        case 'toml':
          // TOML formatting - basic structure
          formattedContent = editor.content
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0)
            .join('\n');
          break;
        default:
          throw new Error(`Formatting not supported for ${data.format}`);
      }
      
      // Update the editor content
      setRawData(formattedContent);
      
      toast.success('Content formatted successfully');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Formatting failed';
      toast.error(errorMessage);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 px-4 py-3">
      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {/* History Controls */}
            <button
              onClick={handleUndo}
              disabled={!canUndo}
              className={`p-2 rounded-md transition-colors duration-200 ${
                canUndo 
                  ? 'hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-700 dark:text-gray-300' 
                  : 'opacity-50 cursor-not-allowed text-gray-400 dark:text-gray-500'
              }`}
              title="Undo"
            >
              <Undo size={16} />
            </button>
            
            <button
              onClick={handleRedo}
              disabled={!canRedo}
              className={`p-2 rounded-md transition-colors duration-200 ${
                canRedo 
                  ? 'hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-700 dark:text-gray-300' 
                  : 'opacity-50 cursor-not-allowed text-gray-400 dark:text-gray-500'
              }`}
              title="Redo"
            >
              <Redo size={16} />
            </button>

            <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-2" />

            {/* File Operations */}
            <label className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer transition-colors duration-200 text-gray-700 dark:text-gray-300" title="Upload file">
              <Upload size={16} />
              <input
                type="file"
                accept=".json,.yaml,.yml,.xml,.csv,.toml"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <button
              onClick={handleCopy}
              className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-200 text-gray-700 dark:text-gray-300"
              title="Copy to clipboard"
            >
              <Copy size={16} />
            </button>

            <button
              onClick={handleBeautify}
              className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-200 text-gray-700 dark:text-gray-300"
              title="Format/Beautify"
            >
              <Wand2 size={16} />
            </button>

            <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-2" />

            {/* Reset */}
            <button
              onClick={handleReset}
              className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-200 text-gray-700 dark:text-gray-300"
              title="Reset to default"
            >
              <RotateCcw size={16} />
            </button>
          </div>

          <div className="flex items-center space-x-2">
            {/* Visualization Controls */}
            <button
              onClick={toggleLabels}
              className={`p-2 rounded-md transition-colors duration-200 ${
                visualization.showLabels 
                  ? 'bg-primary text-white' 
                  : 'hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-700 dark:text-gray-300'
              }`}
              title={visualization.showLabels ? 'Hide labels' : 'Show labels'}
            >
              {visualization.showLabels ? <Eye size={16} /> : <EyeOff size={16} />}
            </button>

            {/* Status Indicator */}
            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
              <div className={`w-2 h-2 rounded-full ${
                data.isValid ? 'bg-green-500' : 'bg-red-500'
              }`} />
              <span>{data.isValid ? 'Valid' : 'Invalid'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
