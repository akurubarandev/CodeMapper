import { CodeGenerationType, CodeGenerationOptions } from '@/types';

export class CodeGenerator {
  static generate(data: any, type: CodeGenerationType, options: CodeGenerationOptions = {}): string {
    const defaultOptions: CodeGenerationOptions = {
      type,
      includeComments: true,
      useInterfaces: true,
      exportDefault: false,
      namingConvention: 'camelCase',
      ...options,
    };

    switch (type) {
      case 'typescript':
        return this.generateTypeScript(data, defaultOptions);
      case 'go':
        return this.generateGo(data, defaultOptions);
      case 'rust':
        return this.generateRust(data, defaultOptions);
      case 'json-schema':
        return this.generateJSONSchema(data, defaultOptions);
      case 'mock-data':
        return this.generateMockData(data, defaultOptions);
      default:
        throw new Error(`Unsupported code generation type: ${type}`);
    }
  }

  private static generateTypeScript(data: any, options: CodeGenerationOptions): string {
    const interfaceName = this.toPascalCase('Data');
    let result = '';

    if (options.includeComments) {
      result += '/**\n';
      result += ' * Auto-generated TypeScript interface\n';
      result += ' * Generated from JSON data\n';
      result += ' */\n\n';
    }

    if (options.exportDefault) {
      result += `export default interface ${interfaceName} {\n`;
    } else {
      result += `export interface ${interfaceName} {\n`;
    }

    const properties = this.extractProperties(data);
    properties.forEach((prop, index) => {
      const isLast = index === properties.length - 1;
      result += `  ${prop.name}: ${prop.type}${isLast ? '' : ';'}\n`;
    });

    result += '}\n';
    return result;
  }

  private static generateGo(data: any, options: CodeGenerationOptions): string {
    const structName = this.toPascalCase('Data');
    let result = '';

    if (options.includeComments) {
      result += '// Auto-generated Go struct\n';
      result += '// Generated from JSON data\n\n';
    }

    result += `package main\n\n`;
    result += `type ${structName} struct {\n`;

    const properties = this.extractProperties(data);
    properties.forEach((prop) => {
      const goType = this.toGoType(prop.type);
      const jsonTag = this.toSnakeCase(prop.name);
      result += `\t${this.toPascalCase(prop.name)} ${goType} \`json:"${jsonTag}"\`\n`;
    });

    result += '}\n';
    return result;
  }

  private static generateRust(data: any, options: CodeGenerationOptions): string {
    const structName = this.toPascalCase('Data');
    let result = '';

    if (options.includeComments) {
      result += '// Auto-generated Rust struct\n';
      result += '// Generated from JSON data\n\n';
    }

    result += `use serde::{Deserialize, Serialize};\n\n`;
    result += `#[derive(Debug, Serialize, Deserialize)]\n`;
    result += `pub struct ${structName} {\n`;

    const properties = this.extractProperties(data);
    properties.forEach((prop) => {
      const rustType = this.toRustType(prop.type);
      const serdeTag = this.toSnakeCase(prop.name);
      result += `    #[serde(rename = "${serdeTag}")]\n`;
      result += `    pub ${this.toSnakeCase(prop.name)}: ${rustType},\n`;
    });

    result += '}\n';
    return result;
  }

  private static generateJSONSchema(data: any, options: CodeGenerationOptions): string {
    const schema = this.createJSONSchema(data);
    return JSON.stringify(schema, null, 2);
  }

  private static generateMockData(data: any, options: CodeGenerationOptions): string {
    const mockData = this.createMockData(data);
    return JSON.stringify(mockData, null, 2);
  }

  private static extractProperties(data: any): Array<{ name: string; type: string }> {
    if (typeof data !== 'object' || data === null) {
      return [{ name: 'value', type: this.getTypeScriptType(data) }];
    }

    if (Array.isArray(data)) {
      if (data.length === 0) {
        return [{ name: 'items', type: 'any[]' }];
      }
      const itemType = this.getTypeScriptType(data[0]);
      return [{ name: 'items', type: `${itemType}[]` }];
    }

    return Object.entries(data).map(([key, value]) => ({
      name: this.toCamelCase(key),
      type: this.getTypeScriptType(value),
    }));
  }

  private static getTypeScriptType(value: any): string {
    if (value === null) return 'null';
    if (Array.isArray(value)) {
      if (value.length === 0) return 'any[]';
      const itemType = this.getTypeScriptType(value[0]);
      return `${itemType}[]`;
    }
    if (typeof value === 'object') return 'object';
    return typeof value;
  }

  private static toGoType(tsType: string): string {
    switch (tsType) {
      case 'string': return 'string';
      case 'number': return 'float64';
      case 'boolean': return 'bool';
      case 'null': return 'interface{}';
      default: return 'interface{}';
    }
  }

  private static toRustType(tsType: string): string {
    switch (tsType) {
      case 'string': return 'String';
      case 'number': return 'f64';
      case 'boolean': return 'bool';
      case 'null': return 'Option<()>';
      default: return 'serde_json::Value';
    }
  }

  private static createJSONSchema(data: any): any {
    if (typeof data === 'string') {
      return { type: 'string' };
    }
    if (typeof data === 'number') {
      return { type: 'number' };
    }
    if (typeof data === 'boolean') {
      return { type: 'boolean' };
    }
    if (data === null) {
      return { type: 'null' };
    }
    if (Array.isArray(data)) {
      return {
        type: 'array',
        items: data.length > 0 ? this.createJSONSchema(data[0]) : {},
      };
    }
    if (typeof data === 'object') {
      const properties: any = {};
      const required: string[] = [];
      
      Object.entries(data).forEach(([key, value]) => {
        properties[key] = this.createJSONSchema(value);
        if (value !== null && value !== undefined) {
          required.push(key);
        }
      });

      return {
        type: 'object',
        properties,
        required,
      };
    }
    return {};
  }

  private static createMockData(data: any): any {
    if (typeof data === 'string') {
      return 'mock string';
    }
    if (typeof data === 'number') {
      return 42;
    }
    if (typeof data === 'boolean') {
      return true;
    }
    if (data === null) {
      return null;
    }
    if (Array.isArray(data)) {
      return data.slice(0, 3).map(item => this.createMockData(item));
    }
    if (typeof data === 'object') {
      const mock: any = {};
      Object.entries(data).forEach(([key, value]) => {
        mock[key] = this.createMockData(value);
      });
      return mock;
    }
    return data;
  }

  private static toCamelCase(str: string): string {
    return str.replace(/([-_][a-z])/gi, ($1) => {
      return $1.toUpperCase().replace('-', '').replace('_', '');
    });
  }

  private static toPascalCase(str: string): string {
    const camelCase = this.toCamelCase(str);
    return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
  }

  private static toSnakeCase(str: string): string {
    return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  }
}
