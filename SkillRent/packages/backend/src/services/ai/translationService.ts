/**
 * Translation Service (Claude API)
 * Translates chat messages between users with different language preferences.
 */
import { getClaudeClient, CLAUDE_MODEL, CLAUDE_LIMITS } from '../../config/claude';
import { logger } from '../../config/logger';

export interface TranslationResult {
  originalText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  confidence: number;
}

export async function translateMessage(
  text: string,
  targetLanguage: string,
  sourceLanguage?: string,
): Promise<TranslationResult> {
  try {
    const client = getClaudeClient();
    const prompt = `Translate the following message to ${targetLanguage}. Keep it natural and conversational. ${sourceLanguage ? `Source language: ${sourceLanguage}.` : 'Detect source language.'}
Message: "${text}"
Return JSON: { "translatedText": "translated", "sourceLanguage": "detected/given lang code", "confidence": 0-1 }`;

    const response = await client.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: CLAUDE_LIMITS.translation.maxTokens,
      messages: [{ role: 'user', content: prompt }],
    });

    const content = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON');
    const parsed = JSON.parse(jsonMatch[0]);

    return {
      originalText: text,
      translatedText: parsed.translatedText,
      sourceLanguage: parsed.sourceLanguage || sourceLanguage || 'unknown',
      targetLanguage,
      confidence: parsed.confidence || 0.8,
    };
  } catch (err) {
    logger.error('Translation failed', { err });
    return { originalText: text, translatedText: text, sourceLanguage: sourceLanguage || 'unknown', targetLanguage, confidence: 0 };
  }
}
