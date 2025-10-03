export type SupportedFormat = 'json' | 'yaml' | 'xml' | 'csv' | 'toml' | 'protobuf' | 'avro';

export type VisualizationType = 'tree' | 'radial' | 'force' | 'table' | 'sankey' | '3d';

export type CodeGenerationType = 'typescript' | 'go' | 'rust' | 'json-schema' | 'mock-data';

export interface DataState {
  rawData: string;
  parsedData: any;
  format: SupportedFormat;
  isValid: boolean;
  error: string | null;
  lastModified: number;
}

export interface EditorState {
  content: string;
  language: SupportedFormat;
  theme: 'light' | 'dark';
  fontSize: number;
  wordWrap: boolean;
  minimap: boolean;
}

export interface VisualizationState {
  type: VisualizationType;
  layout: 'horizontal' | 'vertical';
  showLabels: boolean;
  nodeSize: 'small' | 'medium' | 'large';
  edgeStyle: 'straight' | 'curved' | 'stepped';
}

export interface AppState {
  data: DataState;
  editor: EditorState;
  visualization: VisualizationState;
  isLoading: boolean;
  history: DataState[];
  historyIndex: number;
}

export interface ExportOptions {
  format: 'png' | 'jpeg' | 'svg' | 'pdf';
  quality: number;
  width: number;
  height: number;
  backgroundColor: string;
}

export interface ShareOptions {
  includeData: boolean;
  includeVisualization: boolean;
  expiration: number; // hours
}

export interface JWTDecodeResult {
  header: any;
  payload: any;
  signature: string;
  isValid: boolean;
  error?: string;
}

export interface JSONPathResult {
  path: string;
  value: any;
  type: string;
}

export interface CodeGenerationOptions {
  type: CodeGenerationType;
  includeComments: boolean;
  useInterfaces: boolean;
  exportDefault: boolean;
  namingConvention: 'camelCase' | 'snake_case' | 'PascalCase';
}

export interface UtilityFunction {
  name: string;
  description: string;
  category: 'jwt' | 'jsonpath' | 'jq' | 'randomize' | 'validate';
  execute: (data: any, options?: any) => Promise<any>;
}

export interface WorkerMessage {
  type: 'parse' | 'validate' | 'convert' | 'generate';
  payload: any;
  id: string;
}

export interface WorkerResponse {
  type: 'success' | 'error';
  payload: any;
  id: string;
  error?: string;
}
