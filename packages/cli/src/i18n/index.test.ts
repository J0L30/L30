/**
 * @license
 * Copyright 2025 Qwen
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, vi } from 'vitest';
import {
  getCurrentLanguage,
  setLanguage,
  setLanguageAsync,
} from './index.js';
import {
  SUPPORTED_LANGUAGE_CODES,
  isSupportedLanguageCode,
} from './languages.js';

describe('i18n language code validation', () => {
  it('should accept every explicitly supported language code', () => {
    for (const code of SUPPORTED_LANGUAGE_CODES) {
      expect(isSupportedLanguageCode(code)).toBe(true);
    }
  });

  it('should reject path traversal and unsupported codes', () => {
    expect(isSupportedLanguageCode('../../../etc/passwd')).toBe(false);
    expect(isSupportedLanguageCode('..\\..\\windows\\system32')).toBe(false);
    expect(isSupportedLanguageCode('en/../../etc/passwd')).toBe(false);
    expect(isSupportedLanguageCode('en_US')).toBe(false);
    expect(isSupportedLanguageCode('en-US')).toBe(false);
    expect(isSupportedLanguageCode('')).toBe(false);
  });

  it('should fall back to en with a warning when setLanguage gets an unsupported code', () => {
    setLanguage('zh');
    expect(getCurrentLanguage()).toBe('zh');

    const stderrWrite = vi
      .spyOn(process.stderr, 'write')
      .mockImplementation(() => true);
    try {
      // Deliberately invalid at runtime despite the `string` member of the union.
      setLanguage('../../../etc/passwd');
      expect(getCurrentLanguage()).toBe('en');
      const output = stderrWrite.mock.calls
        .map((call) => String(call[0]))
        .join('');
      expect(output).toContain("Falling back to 'en'");
    } finally {
      stderrWrite.mockRestore();
    }
  });

  it('should fall back to en asynchronously for unsupported codes', async () => {
    await setLanguageAsync('de');
    expect(getCurrentLanguage()).toBe('de');

    const stderrWrite = vi
      .spyOn(process.stderr, 'write')
      .mockImplementation(() => true);
    try {
      await setLanguageAsync('bad/lang');
      expect(getCurrentLanguage()).toBe('en');
    } finally {
      stderrWrite.mockRestore();
    }
  });
});