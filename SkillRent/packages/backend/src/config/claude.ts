/**
 * Anthropic Claude API Configuration
 * Uses Claude claude-sonnet-4 for mission parsing, prophecy, swap evaluation,
 * review sentiment analysis, stream highlights, and translation.
 */
import Anthropic from '@anthropic-ai/sdk';
import { logger } from './logger';

let claudeClient: Anthropic | null = null;

export function getClaudeClient(): Anthropic {
  if (!claudeClient) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      logger.warn('ANTHROPIC_API_KEY not set — AI features will be disabled');
      throw new Error('Anthropic API key not configured');
    }
    claudeClient = new Anthropic({ apiKey });
    logger.info('Anthropic Claude client initialized');
  }
  return claudeClient;
}

/** Default model for all AI features */
export const CLAUDE_MODEL = 'claude-sonnet-4-20250514';

/** Token limits by feature to control costs */
export const CLAUDE_LIMITS = {
  missionParser: { maxTokens: 1024 },
  prophecy: { maxTokens: 2048 },
  swapEvaluator: { maxTokens: 512 },
  reviewAnalyzer: { maxTokens: 512 },
  streamHighlights: { maxTokens: 1024 },
  translation: { maxTokens: 1024 },
} as const;
