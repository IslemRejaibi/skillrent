import { IMission } from './mission.types';
import { IMessage } from './messaging.types';
import { INotification } from './notification.types';
import { TrustScore } from './user.types';
import { SurgeZone } from './surge.types';

export interface ClientToServerEvents {
  join_room: (conversationId: string) => void;
  leave_room: (conversationId: string) => void;
  send_message: (payload: { conversationId: string; content: string; type: string }) => void;
  typing_start: (conversationId: string) => void;
  typing_stop: (conversationId: string) => void;
  update_location: (payload: { lat: number; lng: number }) => void;
  set_availability_status: (status: boolean) => void;
  join_stream: (streamId: string) => void;
  leave_stream: (streamId: string) => void;
  stream_message: (payload: { streamId: string; content: string }) => void;
  stream_tip: (payload: { streamId: string; amount: number }) => void;
  join_squad_room: (squadId: string) => void;
}

export interface ServerToClientEvents {
  new_message: (message: IMessage) => void;
  typing_indicator: (payload: { userId: string; conversationId: string; isTyping: boolean }) => void;
  mission_new: (mission: IMission) => void;
  mission_matched: (missionId: string) => void;
  mission_flash_alert: (mission: IMission) => void;
  mission_expired: (missionId: string) => void;
  user_location_update: (payload: { userId: string; coords: { lat: number; lng: number } }) => void;
  notification_new: (notification: INotification) => void;
  trust_score_updated: (newScore: TrustScore) => void;
  surge_zone_update: (zone: SurgeZone) => void;
  stream_started: (payload: { streamId: string; skilleeId: string; title: string }) => void;
  stream_viewer_update: (payload: { streamId: string; count: number }) => void;
  stream_message: (payload: { streamId: string; message: unknown }) => void;
  squad_member_update: (payload: { squadId: string; memberId: string; status: string }) => void;
  squad_subtask_update: (payload: { squadId: string; memberId: string; status: string }) => void;
  error: (payload: { code: string; message: string }) => void;
}
