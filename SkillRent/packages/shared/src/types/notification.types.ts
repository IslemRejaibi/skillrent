export type NotificationType =
  | 'new_mission_nearby'
  | 'message_received'
  | 'mission_accepted'
  | 'mission_completed'
  | 'mission_cancelled'
  | 'review_received'
  | 'quest_completed'
  | 'league_promotion'
  | 'league_demotion'
  | 'help_flash_alert'
  | 'stream_started'
  | 'prophecy_alert'
  | 'surge_alert'
  | 'squad_invite'
  | 'morning_digest'
  | 'weekly_wrapped'
  | 'skill_coin_earned'
  | 'trust_score_updated'
  | 'passport_updated'
  | 'legacy_revenue'
  | 'future_reminder'
  | 'streak_reminder'
  | 'achievement_unlocked';

export interface INotification {
  _id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  imageUrl?: string;
  isRead: boolean;
  isDelivered: boolean;
  scheduledFor?: string;
  createdAt: string;
}
