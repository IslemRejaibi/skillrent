export type MessageType = 'text' | 'image' | 'location' | 'missionCard' | 'quote' | 'voice';

export type MessageReaction = 'check' | 'thumbs_up' | 'question';

export interface IMessage {
  _id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: MessageType;
  mediaUrl?: string;
  location?: { lat: number; lng: number; address?: string };
  missionCardId?: string;
  quoteData?: {
    service: string;
    price: number;
    currency: string;
    description: string;
    estimatedHours?: number;
  };
  audioDuration?: number;
  transcription?: string;
  reactions: { userId: string; reaction: MessageReaction }[];
  readBy: { userId: string; readAt: string }[];
  isConfidential: boolean;
  isTranslated: boolean;
  originalContent?: string;
  translatedContent?: string;
  createdAt: string;
}

export interface IConversation {
  _id: string;
  participants: string[];
  missionId?: string;
  lastMessage?: Partial<IMessage>;
  unreadCount: { userId: string; count: number }[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
