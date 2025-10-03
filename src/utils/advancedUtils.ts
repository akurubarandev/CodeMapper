import { JWTDecodeResult, JSONPathResult } from '@/types';

export class AdvancedUtils {
  static decodeJWT(token: string): JWTDecodeResult {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        throw new Error('Invalid JWT format');
      }

      const [headerB64, payloadB64, signature] = parts;
      
      // Browser-compatible base64 decoding
      const header = JSON.parse(this.base64UrlDecode(headerB64));
      const payload = JSON.parse(this.base64UrlDecode(payloadB64));

      return {
        header,
        payload,
        signature,
        isValid: true,
      };
    } catch (error) {
      return {
        header: null,
        payload: null,
        signature: '',
        isValid: false,
        error: error instanceof Error ? error.message : 'Unknown JWT error',
      };
    }
  }

  private static base64UrlDecode(str: string): string {
    // Convert base64url to base64
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    
    // Add padding if needed
    while (str.length % 4) {
      str += '=';
    }
    
    // Decode base64
    return atob(str);
  }

  static async queryJSONPath(data: any, path: string): Promise<JSONPathResult[]> {
    try {
      // Dynamic import for browser compatibility
      const jsonpath = await import('jsonpath');
      const results = jsonpath.query(data, path);
      return results.map((value, index) => ({
        path: jsonpath.stringify(jsonpath.paths(data, path)[index]),
        value,
        type: typeof value,
      }));
    } catch (error) {
      throw new Error(`JSONPath query failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static executeJQ(data: any, query: string): any {
    // This is a simplified jq implementation
    // In a real application, you might want to use a proper jq library or WebAssembly version
    try {
      // Basic jq-like operations
      if (query === '.') {
        return data;
      }
      
      if (query.startsWith('.')) {
        const path = query.substring(1);
        if (path === '') {
          return data;
        }
        
        // Simple property access
        const parts = path.split('.');
        let result = data;
        for (const part of parts) {
          if (result && typeof result === 'object') {
            result = result[part];
          } else {
            return null;
          }
        }
        return result;
      }

      // Array operations
      if (query === '.[]') {
        if (Array.isArray(data)) {
          return data;
        }
        return [];
      }

      // Object operations
      if (query === 'keys') {
        if (typeof data === 'object' && data !== null) {
          return Object.keys(data);
        }
        return [];
      }

      if (query === 'values') {
        if (typeof data === 'object' && data !== null) {
          return Object.values(data);
        }
        return [];
      }

      throw new Error(`Unsupported jq query: ${query}`);
    } catch (error) {
      throw new Error(`jq execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static randomizeData(data: any, options: {
    preserveStructure?: boolean;
    stringLength?: number;
    numberRange?: [number, number];
    arrayLength?: number;
  } = {}): any {
    const {
      preserveStructure = true,
      stringLength = 10,
      numberRange = [0, 100],
      arrayLength = 5,
    } = options;

    if (!preserveStructure) {
      return this.generateRandomValue();
    }

    if (Array.isArray(data)) {
      const length = Math.min(data.length, arrayLength);
      return Array.from({ length }, () => this.randomizeData(data[0] || {}, options));
    }

    if (typeof data === 'object' && data !== null) {
      const randomized: any = {};
      Object.keys(data).forEach(key => {
        randomized[key] = this.randomizeData(data[key], options);
      });
      return randomized;
    }

    return this.generateRandomValue(data, options);
  }

  private static generateRandomValue(originalValue?: any, options?: any): any {
    const { stringLength = 10, numberRange = [0, 100] } = options || {};

    if (originalValue === null) {
      return null;
    }

    if (typeof originalValue === 'string') {
      return this.generateRandomString(stringLength);
    }

    if (typeof originalValue === 'number') {
      const [min, max] = numberRange;
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    if (typeof originalValue === 'boolean') {
      return Math.random() > 0.5;
    }

    // Default random value
    return this.generateRandomString(stringLength);
  }

  private static generateRandomString(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  static validateData(data: any, schema: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    try {
      this.validateValue(data, schema, '', errors);
      return {
        isValid: errors.length === 0,
        errors,
      };
    } catch (error) {
      return {
        isValid: false,
        errors: [error instanceof Error ? error.message : 'Unknown validation error'],
      };
    }
  }

  private static validateValue(value: any, schema: any, path: string, errors: string[]): void {
    if (schema.type === 'string' && typeof value !== 'string') {
      errors.push(`Expected string at ${path}, got ${typeof value}`);
    } else if (schema.type === 'number' && typeof value !== 'number') {
      errors.push(`Expected number at ${path}, got ${typeof value}`);
    } else if (schema.type === 'boolean' && typeof value !== 'boolean') {
      errors.push(`Expected boolean at ${path}, got ${typeof value}`);
    } else if (schema.type === 'array' && !Array.isArray(value)) {
      errors.push(`Expected array at ${path}, got ${typeof value}`);
    } else if (schema.type === 'object' && (typeof value !== 'object' || value === null)) {
      errors.push(`Expected object at ${path}, got ${typeof value}`);
    }

    // Additional validation for objects
    if (schema.type === 'object' && schema.properties && typeof value === 'object' && value !== null) {
      Object.keys(schema.properties).forEach(key => {
        const newPath = path ? `${path}.${key}` : key;
        if (key in value) {
          this.validateValue(value[key], schema.properties[key], newPath, errors);
        } else if (schema.required && schema.required.includes(key)) {
          errors.push(`Required property ${newPath} is missing`);
        }
      });
    }

    // Additional validation for arrays
    if (schema.type === 'array' && schema.items && Array.isArray(value)) {
      value.forEach((item, index) => {
        const newPath = `${path}[${index}]`;
        this.validateValue(item, schema.items, newPath, errors);
      });
    }
  }
}
