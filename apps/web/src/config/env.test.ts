import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { env, normalizeApiUrl } from './env';

const parseEnvFile = (fileName: string): Record<string, string> => {
  const filePath = path.resolve(process.cwd(), fileName);
  const content = fs.readFileSync(filePath, 'utf-8');
  return Object.fromEntries(
    content
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#') && line.includes('='))
      .map((line) => {
        const idx = line.indexOf('=');
        return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()];
      })
  );
};

describe('normalizeApiUrl', () => {
  it('returns an empty string when the variable is missing', () => {
    expect(normalizeApiUrl(undefined)).toBe('');
    expect(normalizeApiUrl('   ')).toBe('');
  });

  it('removes trailing slashes', () => {
    expect(normalizeApiUrl('https://api.example.com/')).toBe('https://api.example.com');
  });

  it('removes a trailing /api or /api/v1 because the client adds the /api paths', () => {
    expect(normalizeApiUrl('https://api.example.com/api/v1')).toBe('https://api.example.com');
    expect(normalizeApiUrl('https://api.example.com/api/')).toBe('https://api.example.com');
  });

  it('keeps a stage path such as /qa', () => {
    expect(normalizeApiUrl('https://gw.example.com/qa/api')).toBe('https://gw.example.com/qa');
    expect(normalizeApiUrl('https://gw.example.com/qa')).toBe('https://gw.example.com/qa');
  });
});

describe('env', () => {
  it('exposes the institutional domain with a safe default', () => {
    expect(env.allowedDomain.length).toBeGreaterThan(0);
  });
});

describe('environment files (.env.qa & .env.production)', () => {
  it.each([
    ['.env.qa', 'qa'],
    ['.env.production', 'production']
  ])('%s configures an HTTPS API URL without hardcoded IPv4 addresses', (fileName, expectedEnv) => {
    const vars = parseEnvFile(fileName);
    expect(vars.VITE_APP_ENV).toBe(expectedEnv);
    expect(vars.VITE_API_URL).toMatch(/^https:\/\/[a-z0-9.-]+$/);
    expect(vars.VITE_API_URL).not.toMatch(/\b\d{1,3}(?:\.\d{1,3}){3}\b/);
    expect(vars.VITE_ALLOWED_DOMAIN).toBe('uce.edu.ec');
  });
});
