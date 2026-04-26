import mongoose, { Schema, Document, Model } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUserDocument extends Document {
  email: string;
  passwordHash?: string;
  googleId?: string;
  appleId?: string;
  username: string;
  displayName: string;
  avatar: string;
  role: 'skillee' | 'seeker' | 'both' | 'admin';
  bio?: string;
  skills: {
    category: string;
    name: string;
    level: number;
    yearsOfExperience?: number;
  }[];
  location: {
    address?: string;
    coordinates: { type: string; coordinates: [number, number] };
    radius: number;
    digitalOnly: boolean;
  };
  trustScore: {
    total: number;
    reliability: number;
    reactivity: number;
    quality: number;
    punctuality: number;
    loyalty: number;
    verification: number;
    badge: string;
    lastUpdated: Date;
  };
  skillDna: {
    tech: number; design: number; education: number; home: number;
    health: number; music: number; culinary: number; sport: number;
    legal: number; other: number;
    generatedAt: Date; version: number;
  };
  league: string;
  leaguePoints: number;
  skillCoins: number;
  timeCoins: number;
  isVerified: boolean;
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  isGhost: boolean;
  isSuspended: boolean;
  suspensionReason?: string;
  availability: {
    isAvailableNow: boolean;
    availableUntil?: Date;
    schedule: { day: number; startHour: number; endHour: number }[];
    vacationMode: boolean;
    vacationMessage?: string;
    vacationUntil?: Date;
    dynamicRadiusMorning?: number;
    dynamicRadiusEvening?: number;
    doNotDisturbStart?: number;
    doNotDisturbEnd?: number;
    isEnRoute: boolean;
  };
  solidarity: { enabled: boolean; percentage: number };
  followedBy: mongoose.Types.ObjectId[];
  following: mongoose.Types.ObjectId[];
  fcmToken?: string;
  webPushSubscription?: object;
  preferredLanguage: string;
  notificationPreferences: Record<string, boolean>;
  stats: {
    missionsCompleted: number;
    missionsAsSeeker: number;
    averageRating: number;
    responseRate: number;
    avgResponseTimeMinutes: number;
    streakDays: number;
    lastActiveDate?: Date;
    ecoScoreKg: number;
    totalEarnings: number;
    repeatClientRate: number;
  };
  monthlyGoal?: number;
  loginAttempts: number;
  lockUntil?: Date;
  comparePassword(candidate: string): Promise<boolean>;
  isLocked(): boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, select: false },
    googleId: { type: String, sparse: true },
    appleId: { type: String, sparse: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true, minlength: 3, maxlength: 30, index: true },
    displayName: { type: String, required: true, trim: true, maxlength: 60 },
    avatar: { type: String, default: '' },
    role: { type: String, enum: ['skillee', 'seeker', 'both', 'admin'], default: 'seeker' },
    bio: { type: String, maxlength: 500 },
    skills: [{
      category: { type: String, required: true },
      name: { type: String, required: true },
      level: { type: Number, min: 1, max: 5, default: 1 },
      yearsOfExperience: Number,
    }],
    location: {
      address: String,
      coordinates: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], default: [0, 0] },
      },
      radius: { type: Number, default: 5, min: 1, max: 50 },
      digitalOnly: { type: Boolean, default: false },
    },
    trustScore: {
      total: { type: Number, default: 50, min: 0, max: 100 },
      reliability: { type: Number, default: 50, min: 0, max: 100 },
      reactivity: { type: Number, default: 50, min: 0, max: 100 },
      quality: { type: Number, default: 50, min: 0, max: 100 },
      punctuality: { type: Number, default: 50, min: 0, max: 100 },
      loyalty: { type: Number, default: 50, min: 0, max: 100 },
      verification: { type: Number, default: 0, min: 0, max: 100 },
      badge: { type: String, enum: ['none', 'trusted', 'top_skillee', 'elite'], default: 'none' },
      lastUpdated: { type: Date, default: Date.now },
    },
    skillDna: {
      tech: { type: Number, default: 0 }, design: { type: Number, default: 0 },
      education: { type: Number, default: 0 }, home: { type: Number, default: 0 },
      health: { type: Number, default: 0 }, music: { type: Number, default: 0 },
      culinary: { type: Number, default: 0 }, sport: { type: Number, default: 0 },
      legal: { type: Number, default: 0 }, other: { type: Number, default: 0 },
      generatedAt: { type: Date, default: Date.now },
      version: { type: Number, default: 0 },
    },
    league: { type: String, enum: ['bronze', 'silver', 'gold', 'diamond', 'legend'], default: 'bronze' },
    leaguePoints: { type: Number, default: 0 },
    skillCoins: { type: Number, default: 0 },
    timeCoins: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    isGhost: { type: Boolean, default: false },
    isSuspended: { type: Boolean, default: false },
    suspensionReason: String,
    availability: {
      isAvailableNow: { type: Boolean, default: false },
      availableUntil: Date,
      schedule: [{ day: Number, startHour: Number, endHour: Number }],
      vacationMode: { type: Boolean, default: false },
      vacationMessage: String,
      vacationUntil: Date,
      dynamicRadiusMorning: Number,
      dynamicRadiusEvening: Number,
      doNotDisturbStart: Number,
      doNotDisturbEnd: Number,
      isEnRoute: { type: Boolean, default: false },
    },
    solidarity: {
      enabled: { type: Boolean, default: false },
      percentage: { type: Number, enum: [5, 10, 15], default: 5 },
    },
    followedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    fcmToken: String,
    webPushSubscription: Schema.Types.Mixed,
    preferredLanguage: { type: String, enum: ['en', 'fr', 'ar'], default: 'en' },
    notificationPreferences: { type: Schema.Types.Mixed, default: {
      newMissionNearby: true, messageReceived: true, missionAccepted: true,
      reviewReceived: true, questCompleted: true, leaguePromotion: true,
      helpFlashAlert: true, skillStreamStarted: true, prophecyAlert: false,
      surgeAlert: true, squadInvite: true, morningDigest: true,
      weeklySummary: true, smartScheduled: true, streakReminder: true,
    }},
    stats: {
      missionsCompleted: { type: Number, default: 0 },
      missionsAsSeeker: { type: Number, default: 0 },
      averageRating: { type: Number, default: 0 },
      responseRate: { type: Number, default: 100 },
      avgResponseTimeMinutes: { type: Number, default: 0 },
      streakDays: { type: Number, default: 0 },
      lastActiveDate: Date,
      ecoScoreKg: { type: Number, default: 0 },
      totalEarnings: { type: Number, default: 0 },
      repeatClientRate: { type: Number, default: 0 },
    },
    monthlyGoal: Number,
    loginAttempts: { type: Number, default: 0 },
    lockUntil: Date,
  },
  { timestamps: true }
);

UserSchema.index({ 'location.coordinates': '2dsphere' });
UserSchema.index({ 'trustScore.total': -1 });
UserSchema.index({ league: 1, leaguePoints: -1 });
UserSchema.index({ username: 'text', displayName: 'text' });

UserSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  if (!this.passwordHash) return false;
  return bcrypt.compare(candidate, this.passwordHash);
};

UserSchema.methods.isLocked = function (): boolean {
  return !!(this.lockUntil && this.lockUntil > new Date());
};

UserSchema.pre('save', async function (next) {
  if (this.isModified('passwordHash') && this.passwordHash && !this.passwordHash.startsWith('$2')) {
    this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  }
  next();
});

export const UserModel: Model<IUserDocument> = mongoose.model<IUserDocument>('User', UserSchema);
