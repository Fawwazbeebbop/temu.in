import { describe, expect, it } from 'vitest';
import { readApiBaseUrl } from './api-url';

describe('development and deployment configuration', () => {
  it('reads and normalizes the supplied API URL', () => {
    expect(readApiBaseUrl(' https://example.test/api/ ')).toBe('https://example.test/api');
    expect(readApiBaseUrl('http://localhost:3000/api')).toBe('http://localhost:3000/api');
  });

  it('rejects absent or invalid configuration', () => {
    for (const value of [undefined, '', '/api', 'ftp://example.test/api',
      'https://user:pass@example.test/api', 'https://example.test/',
      'https://example.test/api?x=1']) {
      expect(() => readApiBaseUrl(value)).toThrow();
    }
  });
});
