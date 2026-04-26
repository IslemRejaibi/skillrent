import Anthropic from '@anthropic-ai/sdk';
import { SkillCategory } from '@skill-rent/shared';
import { logger } from '../config/logger';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';

export const aiService = {
  async analyzeMission(
    title: string,
    description: string,
    coordinates: [number, number]
  ): Promise<{
    suggestedCategory: SkillCategory;
    extractedBudget?: number;
    suggestedUrgency: string;
    isSquadRecommended: boolean;
    matchedSkilleeIds: string[];
  }> {
    const prompt = `Analyze this service request and return a JSON object with keys:
- suggestedCategory: one of [tech, design, education, home, health, music, culinary, sport, legal, other]
- extractedBudget: number or null (extract from text if mentioned)
- suggestedUrgency: one of [urgent, today, week, planned]
- isSquadRecommended: boolean (true if task likely needs multiple skill types)

Title: ${title}
Description: ${description}

Respond ONLY with valid JSON, no explanation.`;

    try {
      const response = await anthropic.messages.create({
        model: MODEL,
        max_tokens: 256,
        messages: [{ role: 'user', content: prompt }],
      });

      const text = response.content[0].type === 'text' ? response.content[0].text : '';
      const parsed = JSON.parse(text.replace(/```json\n?|\n?```/g, '').trim());
      return { ...parsed, matchedSkilleeIds: [] };
    } catch (err) {
      logger.warn('AI analysis failed, using defaults', { err });
      return { suggestedCategory: 'other', suggestedUrgency: 'today', isSquadRecommended: false, matchedSkilleeIds: [] };
    }
  },

  async evaluateSwapEquivalence(
    skillA: string,
    hoursA: number,
    skillB: string,
    hoursB: number
  ): Promise<{ isEquitable: boolean; adjustedHours: number; reasoning: string; equivalencePct: number }> {
    const prompt = `Evaluate if this skill swap is fair based on market rates:
Skill A: ${skillA} for ${hoursA} hours
Skill B: ${skillB} for ${hoursB} hours
Return JSON: { isEquitable: boolean, adjustedHours: number (fair hours for B), reasoning: string (1 sentence), equivalencePct: number (0-100) }
Respond ONLY with valid JSON.`;

    try {
      const response = await anthropic.messages.create({ model: MODEL, max_tokens: 256, messages: [{ role: 'user', content: prompt }] });
      const text = response.content[0].type === 'text' ? response.content[0].text : '';
      return JSON.parse(text.replace(/```json\n?|\n?```/g, '').trim());
    } catch {
      return { isEquitable: hoursA === hoursB, adjustedHours: hoursA, reasoning: 'Unable to evaluate', equivalencePct: 50 };
    }
  },

  async analyzeReviewSentiment(text: string): Promise<{ score: number; isSuspect: boolean }> {
    const prompt = `Analyze this review for sentiment and authenticity:
"${text}"
Return JSON: { score: number (-1 to 1, sentiment), isSuspect: boolean (true if looks fake/spam) }
Respond ONLY with valid JSON.`;

    try {
      const response = await anthropic.messages.create({ model: MODEL, max_tokens: 128, messages: [{ role: 'user', content: prompt }] });
      const t = response.content[0].type === 'text' ? response.content[0].text : '';
      return JSON.parse(t.replace(/```json\n?|\n?```/g, '').trim());
    } catch {
      return { score: 0, isSuspect: false };
    }
  },

  async translateMessage(content: string, targetLang: string): Promise<string> {
    try {
      const response = await anthropic.messages.create({
        model: MODEL,
        max_tokens: 512,
        messages: [{
          role: 'user',
          content: `Translate the following message to ${targetLang}. Return only the translation, nothing else:\n\n${content}`,
        }],
      });
      return response.content[0].type === 'text' ? response.content[0].text.trim() : content;
    } catch {
      return content;
    }
  },

  async generateStreamHighlights(transcript: string): Promise<{ timestamp: number; description: string }[]> {
    try {
      const response = await anthropic.messages.create({
        model: MODEL,
        max_tokens: 512,
        messages: [{
          role: 'user',
          content: `Identify 3 key moments from this stream transcript and return JSON array:
[{ "timestamp": seconds_from_start, "description": "brief description" }]
Transcript (with timestamps): ${transcript.slice(0, 3000)}
Respond ONLY with valid JSON array.`,
        }],
      });
      const t = response.content[0].type === 'text' ? response.content[0].text : '';
      return JSON.parse(t.replace(/```json\n?|\n?```/g, '').trim());
    } catch {
      return [];
    }
  },

  async generateProphecy(
    historicalData: Record<string, unknown>[],
    zone: string,
    categories: string[]
  ): Promise<Record<string, unknown>> {
    const prompt = `Based on this historical mission data for zone ${zone}, predict demand for next 7 days for categories: ${categories.join(', ')}.
Data summary: ${JSON.stringify(historicalData).slice(0, 2000)}
Return JSON: { categories: [ { category, forecast: [{date, expectedDemand, confidence: low|medium|high, surgeExpected}], trend: up|stable|down, insightText } ], overallInsight: string }
Respond ONLY with valid JSON.`;

    try {
      const response = await anthropic.messages.create({ model: MODEL, max_tokens: 1024, messages: [{ role: 'user', content: prompt }] });
      const t = response.content[0].type === 'text' ? response.content[0].text : '';
      return JSON.parse(t.replace(/```json\n?|\n?```/g, '').trim());
    } catch {
      return { categories: [], overallInsight: 'Prediction unavailable' };
    }
  },
};
