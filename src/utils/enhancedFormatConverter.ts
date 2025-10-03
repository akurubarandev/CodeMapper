import { SupportedFormat } from '@/types';
import * as protobuf from 'protobufjs';
import * as avro from 'avro-js';

export class EnhancedFormatConverter {
  static async convert(data: any, fromFormat: SupportedFormat, toFormat: SupportedFormat): Promise<string> {
    try {
      // First, ensure we have parsed data
      let parsedData = data;
      if (typeof data === 'string') {
        parsedData = await this.parse(data, fromFormat);
      }

      // Then convert to target format
      switch (toFormat) {
        case 'json':
          return JSON.stringify(parsedData, null, 2);
        
        case 'yaml':
          const yaml = await import('js-yaml');
          return yaml.dump(parsedData, {
            indent: 2,
            lineWidth: 120,
            noRefs: true,
            sortKeys: false,
          });
        
        case 'xml':
          const xml2js = await import('xml2js');
          const builder = new xml2js.Builder({
            rootName: 'root',
            xmldec: { version: '1.0', encoding: 'UTF-8' },
            renderOpts: { pretty: true, indent: '  ', newline: '\n' },
          });
          return builder.buildObject(parsedData);
        
        case 'csv':
          const Papa = await import('papaparse');
          if (Array.isArray(parsedData)) {
            return Papa.unparse(parsedData);
          } else if (typeof parsedData === 'object') {
            // Convert object to array format
            const arrayData = Object.entries(parsedData).map(([key, value]) => ({
              key,
              value: typeof value === 'object' ? JSON.stringify(value) : value,
            }));
            return Papa.unparse(arrayData);
          }
          throw new Error('CSV conversion requires array or object data');
        
        case 'toml':
          const toml = await import('toml');
          return toml.stringify(parsedData);
        
        case 'protobuf':
          return await this.convertToProtobuf(parsedData);
        
        case 'avro':
          return await this.convertToAvro(parsedData);
        
        default:
          throw new Error(`Unsupported target format: ${toFormat}`);
      }
    } catch (error) {
      throw new Error(`Conversion failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async parse(content: string, format: SupportedFormat): Promise<any> {
    switch (format) {
      case 'json':
        return JSON.parse(content);
      
      case 'yaml':
        const yaml = await import('js-yaml');
        return yaml.load(content);
      
      case 'xml':
        const xml2js = await import('xml2js');
        const parser = new xml2js.Parser({
          explicitArray: false,
          mergeAttrs: true,
        });
        return await parser.parseStringPromise(content);
      
      case 'csv':
        const Papa = await import('papaparse');
        const result = Papa.parse(content, {
          header: true,
          skipEmptyLines: true,
          transformHeader: (header) => header.trim(),
        });
        return result.data;
      
      case 'toml':
        const toml = await import('toml');
        return toml.parse(content);
      
      case 'protobuf':
        return await this.parseProtobuf(content);
      
      case 'avro':
        return await this.parseAvro(content);
      
      default:
        throw new Error(`Unsupported format: ${format}`);
    }
  }

  static validate(content: string, format: SupportedFormat): { isValid: boolean; error?: string } {
    try {
      this.parse(content, format);
      return { isValid: true };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Unknown validation error',
      };
    }
  }

  static async getFormatFromContent(content: string): Promise<SupportedFormat | null> {
    const trimmed = content.trim();
    
    // JSON detection
    if ((trimmed.startsWith('{') && trimmed.endsWith('}')) ||
        (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
      try {
        JSON.parse(trimmed);
        return 'json';
      } catch {
        // Not JSON
      }
    }

    // YAML detection
    if (trimmed.includes(':') && !trimmed.includes('<')) {
      try {
        const yaml = await import('js-yaml');
        yaml.load(trimmed);
        return 'yaml';
      } catch {
        // Not YAML
      }
    }

    // XML detection
    if (trimmed.startsWith('<') && trimmed.endsWith('>')) {
      return 'xml';
    }

    // CSV detection
    if (trimmed.includes(',') && trimmed.split('\n').length > 1) {
      return 'csv';
    }

    // TOML detection
    if (trimmed.includes('=') && !trimmed.includes('{')) {
      try {
        const toml = await import('toml');
        toml.parse(trimmed);
        return 'toml';
      } catch {
        // Not TOML
      }
    }

    // Protobuf detection
    if (trimmed.includes('message ') || trimmed.includes('syntax =')) {
      return 'protobuf';
    }

    // Avro detection
    if (trimmed.includes('"type"') && trimmed.includes('"fields"')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed.type && parsed.fields) {
          return 'avro';
        }
      } catch {
        // Not Avro
      }
    }

    return null;
  }

  private static async convertToProtobuf(data: any): Promise<string> {
    // Generate a simple protobuf schema from the data
    const schema = this.generateProtobufSchema(data);
    return schema;
  }

  private static async convertToAvro(data: any): Promise<string> {
    // Generate an Avro schema from the data
    const schema = this.generateAvroSchema(data);
    return JSON.stringify(schema, null, 2);
  }

  private static async parseProtobuf(content: string): Promise<any> {
    try {
      // This is a simplified protobuf parser
      // In a real implementation, you'd need the actual .proto file
      const root = protobuf.Root.fromJSON({
        nested: {
          Data: {
            fields: {
              value: {
                type: 'string',
                id: 1
              }
            }
          }
        }
      });
      
      // For now, return the content as JSON
      return { message: 'Protobuf parsing requires schema definition', content };
    } catch (error) {
      throw new Error(`Protobuf parsing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static async parseAvro(content: string): Promise<any> {
    try {
      const schema = JSON.parse(content);
      const type = avro.parse(schema);
      // For demonstration, return the schema
      return { schema, message: 'Avro parsing requires binary data' };
    } catch (error) {
      throw new Error(`Avro parsing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static generateProtobufSchema(data: any): string {
    let schema = 'syntax = "proto3";\n\n';
    schema += 'package codemapper;\n\n';
    schema += 'message Data {\n';
    
    if (typeof data === 'object' && data !== null) {
      let fieldId = 1;
      Object.entries(data).forEach(([key, value]) => {
        const fieldType = this.getProtobufType(value);
        schema += `  ${fieldType} ${key} = ${fieldId};\n`;
        fieldId++;
      });
    } else {
      schema += `  string value = 1;\n`;
    }
    
    schema += '}\n';
    return schema;
  }

  private static generateAvroSchema(data: any): any {
    if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
      const fields = Object.entries(data).map(([name, value]) => ({
        name,
        type: this.getAvroType(value)
      }));
      
      return {
        type: 'record',
        name: 'Data',
        fields
      };
    } else if (Array.isArray(data)) {
      return {
        type: 'array',
        items: data.length > 0 ? this.getAvroType(data[0]) : 'null'
      };
    } else {
      return {
        type: 'record',
        name: 'Data',
        fields: [{
          name: 'value',
          type: this.getAvroType(data)
        }]
      };
    }
  }

  private static getProtobufType(value: any): string {
    if (typeof value === 'string') return 'string';
    if (typeof value === 'number') return value % 1 === 0 ? 'int64' : 'double';
    if (typeof value === 'boolean') return 'bool';
    if (Array.isArray(value)) return 'repeated string';
    if (typeof value === 'object' && value !== null) return 'string'; // Simplified
    return 'string';
  }

  private static getAvroType(value: any): string | any {
    if (typeof value === 'string') return 'string';
    if (typeof value === 'number') return value % 1 === 0 ? 'long' : 'double';
    if (typeof value === 'boolean') return 'boolean';
    if (value === null) return 'null';
    if (Array.isArray(value)) {
      return {
        type: 'array',
        items: value.length > 0 ? this.getAvroType(value[0]) : 'null'
      };
    }
    if (typeof value === 'object' && value !== null) {
      const fields = Object.entries(value).map(([name, val]) => ({
        name,
        type: this.getAvroType(val)
      }));
      return {
        type: 'record',
        name: 'Record',
        fields
      };
    }
    return 'string';
  }
}
