/**
 * Swap Evaluator Service (Claude API)
 * Evaluates the equivalence of two skills for barter exchanges.
 */
import { getClaudeClient, CLAUDE_MODEL, CLAUDE_LIMITS } from '../../config/claude';
import { logger } from '../../config/logger';

export interface SwapEvaluation {
  isEquivalent: boolean;
  skillAValue: number;
  skillBValue: number;
  suggestedHoursA: number;
  suggestedHoursB: number;
  timeCoinEquivalent: number;
  explanation: string;
}

export async function evaluateSwap(
  skillA: { name: string; category: string; hourlyRate?: number },
  skillB: { name: string; category: string; hourlyRate?: number },
  hoursOffered: number,
): Promise<SwapEvaluation> {
  try {
    const client = getClaudeClient();
    const prompt = `Evaluate a skill swap on a local marketplace.
Skill A: ${skillA.name} (${skillA.category}, ~${skillA.hourlyRate || '?'}€/h) offering ${hoursOffered}h
Skill B: ${skillB.name} (${skillB.category}, ~${skillB.hourlyRate || '?'}€/h)

Return JSON: { "isEquivalent": bool, "skillAValue": €, "skillBValue": €, "suggestedHoursA": num, "suggestedHoursB": num, "timeCoinEquivalent": num (1TC=30min), "explanation": "short text" }`;

    const response = await client.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: CLAUDE_LIMITS.swapEvaluator.maxTokens,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON');
    return JSON.parse(jsonMatch[0]);
  } catch (err) {
    logger.error('Swap evaluator failed', { err });
    return { isEquivalent: true, skillAValue: 25, skillBValue: 25, suggestedHoursA: hoursOffered, suggestedHoursB: hoursOffered, timeCoinEquivalent: hoursOffered * 2, explanation: 'Default equal exchange' };
  }
}
