/**
 * ProphecyCache Model
 * Caches AI demand forecasts per zone to reduce API calls.
 */
import { Schema, model, Document } from 'mongoose';

export interface IProphecyCache extends Document {
  zone: { lat: number; lng: number; radiusKm: number };
  category: string;
  forecast: Array<{
    date: string;
    demandScore: number;
    recommendedRate: number;
    topSkills: string[];
    confidence: number;
  }>;
  generatedAt: Date;
  validUntil: Date;
}

const ProphecyCacheSchema = new Schema<IProphecyCache>({
  zone: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    radiusKm: { type: Number, default: 2 },
  },
  category: { type: String, required: true, index: true },
  forecast: [{
    date: String,
    demandScore: Number,
    recommendedRate: Number,
    topSkills: [String],
    confidence: Number,
  }],
  generatedAt: { type: Date, default: Date.now },
  validUntil: { type: Date, required: true, index: true },
});

ProphecyCacheSchema.index({ 'zone.lat': 1, 'zone.lng': 1, category: 1 });

export default model<IProphecyCache>('ProphecyCache', ProphecyCacheSchema);
