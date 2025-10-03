'use client';

import { useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useDataStore } from '@/hooks/useDataStore';
import { useTheme } from '@/hooks/useTheme';
import { SupportedFormat } from '@/types';
import { EnhancedFormatConverter } from '@/utils/enhancedFormatConverter';

export function MonacoEditor() {
  const { data, editor, setRawData, setError, setParsedData, setLoading } = useDataStore();
  const { theme } = useTheme();
  const editorRef = useRef<any>(null);

  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;
    
    // Configure editor options
    editor.updateOptions({
      fontSize: editor.fontSize,
      wordWrap: editor.wordWrap ? 'on' : 'off',
      minimap: { enabled: editor.minimap },
      automaticLayout: true,
      scrollBeyondLastLine: false,
      renderWhitespace: 'selection',
      cursorBlinking: 'blink',
      cursorSmoothCaretAnimation: true,
    });

    // Add custom themes
    monaco.editor.defineTheme('codemapper-light', {
      base: 'vs',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#F3F4F6',
        'editor.foreground': '#111827',
        'editorLineNumber.foreground': '#9CA3AF',
        'editor.selectionBackground': '#2563EB20',
        'editorCursor.foreground': '#2563EB',
      },
    });

    monaco.editor.defineTheme('codemapper-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#111827',
        'editor.foreground': '#F3F4F6',
        'editorLineNumber.foreground': '#6B7280',
        'editor.selectionBackground': '#2563EB40',
        'editorCursor.foreground': '#2563EB',
      },
    });
  };

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      setRawData(value);
      parseData(value);
    }
  };

  const parseData = async (content: string) => {
    setLoading(true);
    setError(null);

    try {
      let parsedData: any;

      switch (data.format) {
        case 'json':
          parsedData = JSON.parse(content);
          break;
        case 'yaml':
          try {
            // Dynamic import for YAML parser
            const yaml = await import('js-yaml');
            parsedData = yaml.load(content);
          } catch (yamlError) {
            throw new Error('YAML parsing not available in browser');
          }
          break;
        case 'xml':
          try {
            // Dynamic import for XML parser
            const xml2js = await import('xml2js');
            const parser = new xml2js.Parser();
            parsedData = await parser.parseStringPromise(content);
          } catch (xmlError) {
            throw new Error('XML parsing not available in browser');
          }
          break;
        case 'csv':
          try {
            // Dynamic import for CSV parser
            const Papa = await import('papaparse');
            const result = Papa.parse(content, { header: true });
            parsedData = result.data;
          } catch (csvError) {
            throw new Error('CSV parsing not available in browser');
          }
          break;
        case 'toml':
          try {
            // Dynamic import for TOML parser
            const toml = await import('toml');
            parsedData = toml.parse(content);
          } catch (tomlError) {
            throw new Error('TOML parsing not available in browser');
          }
          break;
        case 'protobuf':
          try {
            parsedData = await EnhancedFormatConverter.parse(content, 'protobuf');
          } catch (protobufError) {
            throw new Error('Protobuf parsing not available in browser');
          }
          break;
        case 'avro':
          try {
            parsedData = await EnhancedFormatConverter.parse(content, 'avro');
          } catch (avroError) {
            throw new Error('Avro parsing not available in browser');
          }
          break;
        default:
          throw new Error(`Unsupported format: ${data.format}`);
      }

      setParsedData(parsedData);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown parsing error';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getLanguage = (format: SupportedFormat): string => {
    switch (format) {
      case 'json':
        return 'json';
      case 'yaml':
        return 'yaml';
      case 'xml':
        return 'xml';
      case 'csv':
        return 'csv';
      case 'toml':
        return 'toml';
      case 'protobuf':
        return 'protobuf';
      case 'avro':
        return 'json'; // Avro schemas are JSON
      default:
        return 'json';
    }
  };

  const getMonacoTheme = (currentTheme: 'light' | 'dark'): string => {
    return currentTheme === 'dark' ? 'codemapper-dark' : 'codemapper-light';
  };

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.updateOptions({
        fontSize: editor.fontSize,
        wordWrap: editor.wordWrap ? 'on' : 'off',
        minimap: { enabled: editor.minimap },
      });
    }
  }, [editor.fontSize, editor.wordWrap, editor.minimap]);

  return (
    <div className="h-full">
      <Editor
        height="100%"
        language={getLanguage(data.format)}
        theme={getMonacoTheme(theme)}
        value={editor.content}
        onChange={handleEditorChange}
        onMount={handleEditorDidMount}
        options={{
          selectOnLineNumbers: true,
          roundedSelection: false,
          readOnly: false,
          cursorStyle: 'line',
          automaticLayout: true,
          scrollBeyondLastLine: false,
          renderWhitespace: 'selection',
          cursorBlinking: 'blink',
          cursorSmoothCaretAnimation: true,
          smoothScrolling: true,
          mouseWheelZoom: true,
          contextmenu: true,
          folding: true,
          foldingStrategy: 'indentation',
          showFoldingControls: 'always',
          bracketPairColorization: {
            enabled: true,
          },
          guides: {
            bracketPairs: true,
            indentation: true,
          },
        }}
        loading={<div className="flex items-center justify-center h-full">Loading editor...</div>}
      />
    </div>
  );
}
