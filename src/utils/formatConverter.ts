import { SupportedFormat } from '@/types';

export class FormatConverter {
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

    return null;
  }
}
