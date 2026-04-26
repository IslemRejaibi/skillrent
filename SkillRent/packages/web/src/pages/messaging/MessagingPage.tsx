import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Search, Send, MoreVertical, Image, MapPin, Mic, Phone } from 'lucide-react';
import { useAuthStore } from '../../stores/auth.store';
import api from '../../services/api';
import { getSocket } from '../../services/socket.service';
import type { IMessage } from '@skill-rent/shared';

/* ------------------------------------------------------------------ */
/*  Local types for populated API responses                            */
/* ------------------------------------------------------------------ */

interface Participant {
  _id: string;
  username: string;
  displayName: string;
  avatar?: string;
  availability?: { isAvailableNow: boolean };
}

interface ConvLastMessage {
  content: string;
  senderId: string;
  type: string;
  createdAt: string;
}

interface Conversation {
  _id: string;
  participants: Participant[];
  lastMessage?: ConvLastMessage;
  unreadCount: { userId: string; count: number }[];
  updatedAt: string;
}

interface Message {
  _id: string;
  conversationId: string;
  senderId: Participant | string;
  content: string;
  type: string;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function getOther(conv: Conversation, myId: string): Participant | undefined {
  return conv.participants.find((p) => p._id !== myId);
}

function getUnread(conv: Conversation, myId: string): number {
  return conv.unreadCount.find((u) => u.userId === myId)?.count ?? 0;
}

function fmtTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffH = (now.getTime() - d.getTime()) / 3600000;
  if (diffH < 1) return `${Math.max(1, Math.round(diffH * 60))}m`;
  if (diffH < 24) return `${Math.round(diffH)}h`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function fmtMsgTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function senderObj(msg: Message): Participant | null {
  if (typeof msg.senderId === 'object' && msg.senderId !== null) return msg.senderId as Participant;
  return null;
}

function getSenderId(msg: Message): string {
  if (typeof msg.senderId === 'object' && msg.senderId !== null) return (msg.senderId as Participant)._id;
  return msg.senderId as string;
}

/* ------------------------------------------------------------------ */
/*  Skeleton                                                           */
/* ------------------------------------------------------------------ */

function ConvSkeleton() {
  return (
    <div className="flex items-center gap-3 px-4 py-3 animate-pulse">
      <div className="w-10 h-10 rounded-full bg-surface-2 dark:bg-surface-2-dark" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3 rounded bg-surface-2 dark:bg-surface-2-dark w-2/3" />
        <div className="h-2.5 rounded bg-surface-2 dark:bg-surface-2-dark w-4/5" />
      </div>
    </div>
  );
}

function MsgSkeleton({ right }: { right?: boolean }) {
  return (
    <div className={`flex ${right ? 'justify-end' : 'justify-start'} animate-pulse`}>
      <div className={`h-10 rounded-2xl bg-surface-2 dark:bg-surface-2-dark ${right ? 'w-48' : 'w-56'}`} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Avatar                                                             */
/* ------------------------------------------------------------------ */

function Avatar({ participant, size = 10 }: { participant?: Participant; size?: number }) {
  const letter = participant?.displayName?.[0]?.toUpperCase() ?? '?';
  if (participant?.avatar) {
    return (
      <img
        src={participant.avatar}
        alt={participant.displayName}
        className={`w-${size} h-${size} rounded-full object-cover`}
      />
    );
  }
  return (
    <div className={`w-${size} h-${size} rounded-full bg-primary-light dark:bg-primary/20 flex items-center justify-center text-primary font-semibold text-sm`}>
      {letter}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function MessagingPage() {
  const { t } = useTranslation('common');
  const { user } = useAuthStore();
  const myId = user?._id ?? '';

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [otherTyping, setOtherTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevConvId = useRef<string | null>(null);

  /* -------- fetch conversations -------- */
  useEffect(() => {
    let cancelled = false;
    setLoadingConvs(true);
    api.get('/messaging/conversations')
      .then(({ data }) => {
        if (!cancelled) setConversations(data.data ?? []);
      })
      .catch(() => {/* silent — user might have no convs yet */})
      .finally(() => { if (!cancelled) setLoadingConvs(false); });
    return () => { cancelled = true; };
  }, []);

  /* -------- fetch messages when conversation selected -------- */
  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    setLoadingMsgs(true);
    setMessages([]);

    api.get(`/messaging/conversations/${selectedId}/messages`)
      .then(({ data }) => {
        if (!cancelled) {
          // API returns newest-first, reverse for display
          setMessages([...(data.data ?? [])].reverse());
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoadingMsgs(false); });

    // Mark as read
    api.patch(`/messaging/conversations/${selectedId}/read`).catch(() => {});
    // Update local unread badge
    setConversations((prev) =>
      prev.map((c) =>
        c._id === selectedId
          ? { ...c, unreadCount: c.unreadCount.map((u) => u.userId === myId ? { ...u, count: 0 } : u) }
          : c
      )
    );

    return () => { cancelled = true; };
  }, [selectedId, myId]);

  /* -------- socket: join/leave rooms + events -------- */
  useEffect(() => {
    const socket = getSocket();
    if (!socket.connected) return;

    // Leave previous room
    if (prevConvId.current && prevConvId.current !== selectedId) {
      socket.emit('leave_room', prevConvId.current);
    }

    if (selectedId) {
      socket.emit('join_room', selectedId);
      prevConvId.current = selectedId;
    }

    const onMessage = (msg: IMessage) => {
      if (msg.conversationId === selectedId) {
        // Add to current chat only if from someone else (we already add our own optimistically)
        if (getSenderId(msg as unknown as Message) !== myId) {
          setMessages((prev) => [...prev, msg as unknown as Message]);
        }
        // Mark read immediately since the conv is open
        api.patch(`/messaging/conversations/${selectedId}/read`).catch(() => {});
      } else {
        // Update unread count for other conversations
        setConversations((prev) =>
          prev.map((c) =>
            c._id === msg.conversationId
              ? {
                  ...c,
                  lastMessage: { content: msg.content, senderId: msg.senderId, type: msg.type, createdAt: msg.createdAt },
                  unreadCount: c.unreadCount.map((u) =>
                    u.userId === myId ? { ...u, count: u.count + 1 } : u
                  ),
                }
              : c
          )
        );
      }
    };

    const onTyping = ({ userId, conversationId, isTyping }: { userId: string; conversationId: string; isTyping: boolean }) => {
      if (conversationId === selectedId && userId !== myId) {
        setOtherTyping(isTyping);
      }
    };

    socket.on('new_message', onMessage);
    socket.on('typing_indicator', onTyping);

    return () => {
      socket.off('new_message', onMessage);
      socket.off('typing_indicator', onTyping);
    };
  }, [selectedId, myId]);

  /* -------- auto-scroll -------- */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, otherTyping]);

  /* -------- send message -------- */
  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || !selectedId || sending) return;

    const optimistic: Message = {
      _id: `opt_${Date.now()}`,
      conversationId: selectedId,
      senderId: { _id: myId, username: user?.username ?? '', displayName: user?.displayName ?? '' },
      content: text,
      type: 'text',
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimistic]);
    setInput('');
    setSending(true);

    // Stop typing indicator
    if (typingTimer.current) clearTimeout(typingTimer.current);
    if (typing) {
      getSocket().emit('typing_stop', selectedId);
      setTyping(false);
    }

    try {
      const { data } = await api.post(`/messaging/conversations/${selectedId}/messages`, { content: text, type: 'text' });
      // Replace optimistic message with real one
      setMessages((prev) => prev.map((m) => m._id === optimistic._id ? (data.data ?? m) : m));
      // Update conversation last message
      setConversations((prev) =>
        prev.map((c) =>
          c._id === selectedId
            ? { ...c, lastMessage: { content: text, senderId: myId, type: 'text', createdAt: new Date().toISOString() }, updatedAt: new Date().toISOString() }
            : c
        )
      );
    } catch {
      // Remove optimistic on failure
      setMessages((prev) => prev.filter((m) => m._id !== optimistic._id));
      setInput(text);
    } finally {
      setSending(false);
    }
  }, [input, selectedId, sending, myId, user, typing]);

  /* -------- typing indicator -------- */
  const handleInputChange = (val: string) => {
    setInput(val);
    if (!selectedId) return;
    const socket = getSocket();
    if (!typing && val.length > 0) {
      setTyping(true);
      socket.emit('typing_start', selectedId);
    }
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      setTyping(false);
      socket.emit('typing_stop', selectedId);
    }, 2000);
  };

  /* -------- keyboard enter to send -------- */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  /* -------- filter conversations -------- */
  const filtered = conversations.filter((c) => {
    if (!search) return true;
    const other = getOther(c, myId);
    return other?.displayName?.toLowerCase().includes(search.toLowerCase());
  });

  const selectedConv = conversations.find((c) => c._id === selectedId);
  const otherParticipant = selectedConv ? getOther(selectedConv, myId) : undefined;

  /* ---------------------------------------------------------------- */

  return (
    <div className="h-[calc(100vh-64px)] flex overflow-hidden">

      {/* ===== Conversations sidebar ===== */}
      <div className="w-80 flex-shrink-0 border-r border-border dark:border-border-dark flex flex-col bg-surface dark:bg-surface-dark">
        <div className="p-4 border-b border-border dark:border-border-dark">
          <h2 className="text-lg font-bold text-text-primary dark:text-text-primary-dark mb-3">
            {t('messages', 'Messages')}
          </h2>
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-2 dark:bg-surface-2-dark">
            <Search className="w-4 h-4 text-text-muted flex-shrink-0" />
            <input
              type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchMessages', 'Search...')}
              className="flex-1 bg-transparent outline-none text-sm text-text-primary dark:text-text-primary-dark placeholder:text-text-muted"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loadingConvs ? (
            Array.from({ length: 4 }).map((_, i) => <ConvSkeleton key={i} />)
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-text-muted text-sm">
              {search ? t('noConvFound', 'No conversation found') : t('noConversations', 'No conversations yet')}
            </div>
          ) : (
            filtered.map((conv) => {
              const other = getOther(conv, myId);
              const unread = getUnread(conv, myId);
              const isOnline = other?.availability?.isAvailableNow;
              return (
                <button
                  key={conv._id}
                  onClick={() => setSelectedId(conv._id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors text-left
                    ${selectedId === conv._id ? 'bg-primary-light dark:bg-primary/10 border-r-2 border-primary' : ''}`}
                >
                  <div className="relative flex-shrink-0">
                    <Avatar participant={other} size={10} />
                    {isOnline && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-success border-2 border-surface dark:border-surface-dark" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-sm font-semibold text-text-primary dark:text-text-primary-dark truncate">
                        {other?.displayName ?? t('unknown', 'Unknown')}
                      </p>
                      <span className="text-[10px] text-text-muted flex-shrink-0">
                        {conv.updatedAt ? fmtTime(conv.updatedAt) : ''}
                      </span>
                    </div>
                    <p className="text-xs text-text-secondary dark:text-text-secondary-dark truncate">
                      {conv.lastMessage?.content ?? t('noMessage', 'Start a conversation')}
                    </p>
                  </div>
                  {unread > 0 && (
                    <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ===== Chat area ===== */}
      {selectedConv ? (
        <div className="flex-1 flex flex-col min-w-0">

          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border dark:border-border-dark bg-surface dark:bg-surface-dark flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar participant={otherParticipant} size={9} />
                {otherParticipant?.availability?.isAvailableNow && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-success border-2 border-surface dark:border-surface-dark" />
                )}
              </div>
              <div>
                <p className="font-semibold text-text-primary dark:text-text-primary-dark text-sm">
                  {otherParticipant?.displayName ?? t('unknown', 'Unknown')}
                </p>
                <p className={`text-xs ${otherParticipant?.availability?.isAvailableNow ? 'text-success' : 'text-text-muted'}`}>
                  {otherParticipant?.availability?.isAvailableNow ? t('online', 'Online') : t('offline', 'Offline')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button className="p-2 rounded-lg hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors" aria-label="Call">
                <Phone className="w-4 h-4 text-text-muted" />
              </button>
              <button className="p-2 rounded-lg hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors" aria-label="More">
                <MoreVertical className="w-4 h-4 text-text-muted" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {loadingMsgs ? (
              <>
                <MsgSkeleton /><MsgSkeleton right /><MsgSkeleton /><MsgSkeleton right /><MsgSkeleton />
              </>
            ) : messages.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <p className="text-text-muted text-sm">{t('noMessages', 'No messages yet. Say hello!')}</p>
              </div>
            ) : (
              <>
                {messages.map((msg) => {
                  const isMe = getSenderId(msg) === myId;
                  const sender = senderObj(msg);
                  return (
                    <motion.div
                      key={msg._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.15 }}
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'} items-end gap-2`}
                    >
                      {!isMe && (
                        <div className="flex-shrink-0 mb-1">
                          <Avatar participant={sender ?? otherParticipant} size={7} />
                        </div>
                      )}
                      <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl ${isMe ? 'bg-primary text-white rounded-br-sm' : 'bg-surface-2 dark:bg-surface-2-dark text-text-primary dark:text-text-primary-dark rounded-bl-sm'}`}>
                        <p className="text-sm leading-relaxed break-words">{msg.content}</p>
                        <p className={`text-[10px] mt-1 ${isMe ? 'text-white/60' : 'text-text-muted'}`}>
                          {fmtMsgTime(msg.createdAt)}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}

                {/* Typing indicator */}
                <AnimatePresence>
                  {otherTyping && (
                    <motion.div
                      key="typing"
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}
                      className="flex items-end gap-2"
                    >
                      <Avatar participant={otherParticipant} size={7} />
                      <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-surface-2 dark:bg-surface-2-dark flex gap-1 items-center">
                        {[0, 1, 2].map((i) => (
                          <span key={i} className="w-1.5 h-1.5 rounded-full bg-text-muted animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input bar */}
          <div className="px-6 py-4 border-t border-border dark:border-border-dark bg-surface dark:bg-surface-dark flex-shrink-0">
            <div className="flex items-center gap-2">
              <button className="p-2 rounded-lg hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors flex-shrink-0" aria-label="Image">
                <Image className="w-5 h-5 text-text-muted" />
              </button>
              <button className="p-2 rounded-lg hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors flex-shrink-0" aria-label="Location">
                <MapPin className="w-5 h-5 text-text-muted" />
              </button>
              <button className="p-2 rounded-lg hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors flex-shrink-0" aria-label="Voice">
                <Mic className="w-5 h-5 text-text-muted" />
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t('typeMessage', 'Type a message...')}
                className="flex-1 px-4 py-2.5 rounded-xl bg-surface-2 dark:bg-surface-2-dark outline-none text-sm text-text-primary dark:text-text-primary-dark placeholder:text-text-muted"
              />
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={sendMessage}
                disabled={!input.trim() || sending}
                className="w-10 h-10 rounded-xl bg-primary hover:bg-primary-hover text-white flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                aria-label="Send"
              >
                {sending ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </motion.button>
            </div>
          </div>
        </div>
      ) : (
        /* Empty state */
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center">
          <div className="w-16 h-16 rounded-full bg-primary-light dark:bg-primary/10 flex items-center justify-center">
            <Send className="w-7 h-7 text-primary" />
          </div>
          <p className="font-semibold text-text-primary dark:text-text-primary-dark">{t('selectConversation', 'Select a conversation')}</p>
          <p className="text-sm text-text-muted max-w-xs">{t('selectConversationHint', 'Choose a conversation from the list to start messaging')}</p>
        </div>
      )}
    </div>
  );
}
