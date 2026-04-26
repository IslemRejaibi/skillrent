/**
 * Mission Parser Service (Claude API)
 * Analyses natural language mission requests and extracts structured data:
 * - Auto-categorizes the need
 * - Extracts budget from natural language
 * - Suggests urgency level
 * - Detects if Squad mission is needed
 * - Suggests pricing based on local history
 */
import { getClaudeClient, CLAUDE_MODEL, CLAUDE_LIMITS } from '../../config/claude';
import { logger } from '../../config/logger';

export interface ParsedMission {
  title: string;
  category: string;
  estimatedBudget: { min: number; max: number; currency: string };
  urgency: 'urgent' | 'today' | 'week' | 'planned';
  isSquad: boolean;
  requiredSkills: string[];
  suggestedDescription: string;
  confidence: number;
}

export async function parseMissionFromText(
  rawText: string,
  userLat?: number,
  userLng?: number,
  locale: string = 'en',
): Promise<ParsedMission> {
  try {
    const client = getClaudeClient();
    const systemPrompt = `You are a mission parser for Skill Rent, a local skills marketplace.
Given a user's natural language request, extract structured mission data.
Respond ONLY with valid JSON matching this schema:
{
  "title": "short title (max 60 chars)",
  "category": "one of: tech, design, education, home, health, music, culinary, sport, legal, other",
  "estimatedBudget": { "min": number, "max": number, "currency": "EUR" },
  "urgency": "urgent|today|week|planned",
  "isSquad": boolean,
  "requiredSkills": ["skill1", "skill2"],
  "suggestedDescription": "clean description (max 200 chars)",
  "confidence": 0.0 to 1.0
}
If budget is not mentioned, estimate based on typical local rates.
If multiple skills are needed simultaneously, set isSquad=true.
User locale: ${locale}. Location: ${userLat || 'unknown'}, ${userLng || 'unknown'}.`;

    const response = await client.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: CLAUDE_LIMITS.missionParser.maxTokens,
      system: systemPrompt,
      messages: [{ role: 'user', content: rawText }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON in Claude response');

    return JSON.parse(jsonMatch[0]) as ParsedMission;
  } catch (err) {
    logger.error('Mission parser failed', { err });
    return {
      title: rawText.slice(0, 60),
      category: 'other',
      estimatedBudget: { min: 20, max: 50, currency: 'EUR' },
      urgency: 'today',
      isSquad: false,
      requiredSkills: [],
      suggestedDescription: rawText.slice(0, 200),
      confidence: 0,
    };
  }
}
