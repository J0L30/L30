/**
 * @license
 * Copyright 2025 Qwen
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FreeLLMOpenAICompatibleProvider } from './freellmapi.js';
import type { ContentGeneratorConfig } from '../../contentGenerator.js';
import type { Config } from '../../../config/config.js';

// Mock OpenAI client to avoid real network calls
vi.mock('openai', () => ({
  default: vi.fn().mockImplementation((config) => ({
    config,
  })),
}));

describe('FreeLLMOpenAICompatibleProvider', () => {
  let provider: FreeLLMOpenAICompatibleProvider;
  let mockContentGeneratorConfig: ContentGeneratorConfig;
  let mockCliConfig: Config;

  beforeEach(() => {
    vi.clearAllMocks();

    mockContentGeneratorConfig = {
      apiKey: 'test-api-key',
      baseUrl: 'https://api.freellmapi.com/v1',
      model: 'freellm-model',
    } as ContentGeneratorConfig;

    mockCliConfig = {
      getCliVersion: vi.fn().mockReturnValue('1.0.0'),
    } as unknown as Config;

    provider = new FreeLLMOpenAICompatibleProvider(
      mockContentGeneratorConfig,
      mockCliConfig,
    );
  });

  describe('isFreeLLMProvider', () => {
    it('returns true when baseUrl includes freellmapi', () => {
      const result = FreeLLMOpenAICompatibleProvider.isFreeLLMProvider(
        mockContentGeneratorConfig,
      );
      expect(result).toBe(true);
    });

    it('returns true for freellmapi without api subdomain', () => {
      const config = {
        ...mockContentGeneratorConfig,
        baseUrl: 'https://freellmapi.com/v1',
      } as ContentGeneratorConfig;

      const result = FreeLLMOpenAICompatibleProvider.isFreeLLMProvider(config);
      expect(result).toBe(true);
    });

    it('returns false for non freellmapi baseUrl', () => {
      const config = {
        ...mockContentGeneratorConfig,
        baseUrl: 'https://api.example.com/v1',
      } as ContentGeneratorConfig;

      const result = FreeLLMOpenAICompatibleProvider.isFreeLLMProvider(config);
      expect(result).toBe(false);
    });

    it('returns false for empty baseUrl', () => {
      const config = {
        ...mockContentGeneratorConfig,
        baseUrl: '',
      } as ContentGeneratorConfig;

      const result = FreeLLMOpenAICompatibleProvider.isFreeLLMProvider(config);
      expect(result).toBe(false);
    });
  });

  describe('buildHeaders', () => {
    it('includes Qwen Code referer and title headers', () => {
      const headers = provider.buildHeaders();
      expect(headers['HTTP-Referer']).toBe(
        'https://github.com/QwenLM/qwen-code.git',
      );
      expect(headers['X-App-Title']).toBe('Qwen Code');
    });
  });

  describe('getDefaultGenerationConfig', () => {
    it('returns temperature 0', () => {
      expect(provider.getDefaultGenerationConfig()).toEqual({
        temperature: 0,
      });
    });
  });
});
