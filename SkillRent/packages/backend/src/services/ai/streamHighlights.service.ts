/**
 * Stream Highlights Service (Claude API)
 * Automatically identifies key moments in a completed stream session.
 */
import { getClaudeClient, CLAUDE_MODEL, CLAUDE_LIMITS } from '../../config/claude';
import { logger } from '../../config/logger';

export interface StreamHighlight {
  timestampSeconds: number;
  durationSeconds: number;
  title: string;
  reason: string;
}

export async function generateStreamHighlights(
  streamTitle: string,
  category: string,
  durationMinutes: number,
  chatMessages: Array<{ timestamp: number; text: string; reactions: number }>,
  viewerPeaks: Array<{ timestamp: number; count: number }>,
): Promise<StreamHighlight[]> {
  try {
    const client = getClaudeClient();
    const prompt = `Analyze a Skill Stream session and identify the 3 key highlight moments.
Stream: "${streamTitle}" (${category}), ${durationMinutes} min.
Chat activity peaks: ${JSON.stringify(chatMessages.slice(0, 20))}
Viewer peaks: ${JSON.stringify(viewerPeaks.slice(0, 10))}
Return JSON array: [{ "timestampSeconds": num, "durationSeconds": 30-60, "title": "short", "reason": "why this is a highlight" }]
Identify max 3 highlights.`;

    const response = await client.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: CLAUDE_LIMITS.streamHighlights.maxTokens,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];
    return JSON.parse(jsonMatch[0]);
  } catch (err) {
    logger.error('Stream highlights generation failed', { err });
    return [];
  }
}
