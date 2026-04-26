/**
 * Prophecy AI Service (Claude API)
 * Generates 7-day demand forecasts per zone and category using
 * historical mission data, seasonality, and local context.
 */
import { getClaudeClient, CLAUDE_MODEL, CLAUDE_LIMITS } from '../../config/claude';
import { logger } from '../../config/logger';

export interface ProphecyPrediction {
  date: string;
  demandScore: number;
  confidence: 'low' | 'medium' | 'high';
}

export interface ProphecyResult {
  zone: { lat: number; lng: number };
  category: string;
  predictions: ProphecyPrediction[];
  insight: string;
  generatedAt: string;
}

export async function generateProphecy(
  category: string,
  lat: number,
  lng: number,
  historicalData: Array<{ date: string; missionCount: number; avgBudget: number }>,
  context?: { weather?: string; events?: string[]; holidays?: string[] },
): Promise<ProphecyResult> {
  try {
    const client = getClaudeClient();
    const prompt = `You are a demand forecasting engine for a local skills marketplace.

Category: ${category}
Location: ${lat.toFixed(4)}, ${lng.toFixed(4)}
Historical data (last 90 days sample): ${JSON.stringify(historicalData.slice(-30))}
Context: ${JSON.stringify(context || {})}

Generate predictions for the next 7 days. Return JSON:
{
  "predictions": [
    { "date": "YYYY-MM-DD", "demandScore": 0-100, "confidence": "low|medium|high" }
  ],
  "insight": "One sentence insight for the Skillee (max 120 chars)"
}`;

    const response = await client.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: CLAUDE_LIMITS.prophecy.maxTokens,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON in response');

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      zone: { lat, lng },
      category,
      predictions: parsed.predictions || [],
      insight: parsed.insight || '',
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    logger.error('Prophecy generation failed', { err, category });
    const predictions: ProphecyPrediction[] = [];
    for (let i = 1; i <= 7; i++) {
      const d = new Date(); d.setDate(d.getDate() + i);
      predictions.push({ date: d.toISOString().split('T')[0], demandScore: 50, confidence: 'low' });
    }
    return { zone: { lat, lng }, category, predictions, insight: 'Forecast unavailable', generatedAt: new Date().toISOString() };
  }
}
