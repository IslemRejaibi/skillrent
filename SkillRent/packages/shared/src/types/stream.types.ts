export type StreamStatus = 'live' | 'ended' | 'archived';

export interface StreamHighlight {
  timestamp: number;
  description: string;
  clipUrl: string;
}

export interface ISkillStream {
  _id: string;
  skilleeId: string;
  title: string;
  category: string;
  status: StreamStatus;
  viewerCount: number;
  peakViewerCount: number;
  totalTips: number;
  streamUrl?: string;
  replayUrl?: string;
  thumbnailUrl?: string;
  highlights: StreamHighlight[];
  engagementScore: number;
  startedAt: string;
  endedAt?: string;
  duration?: number;
  createdAt: string;
}

export interface StreamMessage {
  _id: string;
  streamId: string;
  senderId: string;
  senderName: string;
  content: string;
  type: 'text' | 'tip' | 'recruit';
  tipAmount?: number;
  createdAt: string;
}
