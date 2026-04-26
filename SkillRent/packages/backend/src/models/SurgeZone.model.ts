/**
 * SurgeZone Model
 * Tracks real-time surge pricing data per geographic zone.
 */
import { Schema, model, Document } from 'mongoose';

export interface ISurgeZone extends Document {
  zone: { lat: number; lng: number; radiusKm: number };
  category: string;
  currentMultiplier: number;
  level: 'normal' | 'moderate' | 'high' | 'critical' | 'maximum';
  demand: number;
  supply: number;
  updatedAt: Date;
  history: Array<{ multiplier: number; timestamp: Date }>;
}

const SurgeZoneSchema = new Schema<ISurgeZone>({
  zone: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    radiusKm: { type: Number, default: 2 },
  },
  category: { type: String, required: true },
  currentMultiplier: { type: Number, default: 1.0 },
  level: { type: String, enum: ['normal', 'moderate', 'high', 'critical', 'maximum'], default: 'normal' },
  demand: { type: Number, default: 0 },
  supply: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now },
  history: [{
    multiplier: Number,
    timestamp: { type: Date, default: Date.now },
  }],
});

SurgeZoneSchema.index({ 'zone.lat': 1, 'zone.lng': 1, category: 1 });

export default model<ISurgeZone>('SurgeZone', SurgeZoneSchema);
