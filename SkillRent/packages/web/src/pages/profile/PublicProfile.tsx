import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow, format } from 'date-fns';
import QRCode from 'qrcode';
import {
  MapPin, Clock, Zap, UserPlus, UserMinus, Share2, QrCode,
  ChevronDown, ChevronUp, Play, Radio, Star, Leaf, Flame,
  Award, Shield, BookOpen, Calendar, Download, X,
  CheckCircle, Image, Video as VideoIcon, ExternalLink,
  ChevronRight, Users, TrendingUp, MessageSquare,
} from 'lucide-react';

import api from '../../services/api';
import { useAuthStore } from '../../stores/auth.store';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { Skeleton } from '../../components/ui/Skeleton';
import { SkillDNAChart } from '../../components/ui/SkillDNAChart';
import { TrustMeter } from '../../components/ui/TrustMeter';
import { SKILL_CATEGORY_COLORS } from '@skill-rent/shared';
import type {
  PublicUser, IReview, ISkillStream, ISkillLegacy,
  AvailabilitySlot, UserSkill, SkillDNA,
} from '@skill-rent/shared';
import type { SkillPassportData } from '@skill-rent/shared';

/* ─────────────────────────────────────────────────────────
   Types
───────────────────────────────────────────────────────── */

type ReviewFilter = 'recent' | 'positive' | 'critical';

interface LightboxItem {
  url: string;
  type: 'image' | 'video';
  caption?: string;
}

/* ─────────────────────────────────────────────────────────
   Constants
───────────────────────────────────────────────────────── */

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

const LEAGUE_COLORS: Record<string, string> = {
  bronze: '#CD7F32', silver: '#A8A9AD', gold: '#FFD600',
  diamond: '#B9F2FF', legend: '#6C3BFF',
};

const TRUST_DIM_LABELS: Record<string, string> = {
  reliability: 'Fiabilité', reactivity: 'Réactivité', quality: 'Qualité',
  punctuality: 'Ponctualité', loyalty: 'Fidélité', verification: 'Vérification',
};

/* ─────────────────────────────────────────────────────────
   Small helpers
───────────────────────────────────────────────────────── */

function StarRow({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          size={12}
          className={i < Math.round(value) ? 'text-warning fill-warning' : 'text-surface-3 fill-surface-3'}
        />
      ))}
    </span>
  );
}

function LevelDots({ level }: { level: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={`w-1.5 h-1.5 rounded-full ${i < level ? 'bg-primary' : 'bg-surface-3 dark:bg-surface-3-dark'}`}
        />
      ))}
    </span>
  );
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="text-lg font-bold text-text-primary dark:text-text-primary-dark scroll-mt-24">
      {children}
    </h2>
  );
}

function RatingBreakdown({ reviews }: { reviews: IReview[] }) {
  const counts = [5, 4, 3, 2, 1].map((s) => ({
    stars: s,
    count: reviews.filter((r) => Math.round((r.dimensions as any).overall ?? 3) === s).length,
  }));
  const total = reviews.length || 1;
  return (
    <div className="space-y-1.5">
      {counts.map(({ stars, count }) => (
        <div key={stars} className="flex items-center gap-2">
          <span className="text-xs text-text-muted w-4 text-right">{stars}</span>
          <Star size={10} className="text-warning fill-warning flex-shrink-0" />
          <div className="flex-1 h-1.5 rounded-full bg-surface-2 dark:bg-surface-2-dark overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-warning"
              initial={{ width: 0 }}
              animate={{ width: `${(count / total) * 100}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
          <span className="text-xs text-text-muted w-4">{count}</span>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   Availability calendar (read-only)
───────────────────────────────────────────────────────── */

function AvailabilityCalendar({ schedule }: { schedule: AvailabilitySlot[] }) {
  const slotMap = new Map<string, boolean>();
  schedule.forEach(({ day, startHour, endHour }) => {
    for (let h = startHour; h < endHour; h++) slotMap.set(`${day}-${h}`, true);
  });

  const nextSlots = schedule
    .map(({ day, startHour }) => {
      const today = new Date().getDay();
      const diff = (day - today + 7) % 7;
      const d = new Date();
      d.setDate(d.getDate() + diff);
      d.setHours(startHour, 0, 0, 0);
      return d;
    })
    .filter((d) => d > new Date())
    .sort((a, b) => a.getTime() - b.getTime())
    .slice(0, 3);

  return (
    <div className="space-y-4">
      {/* Mini grid */}
      <div className="overflow-x-auto">
        <div className="min-w-max">
          {/* Day headers */}
          <div className="grid grid-cols-8 gap-0.5 mb-1">
            <div className="text-[10px] text-text-muted" />
            {DAYS.map((d) => (
              <div key={d} className="text-[10px] text-center text-text-muted font-medium">{d}</div>
            ))}
          </div>
          {/* Hour rows — show 8-22 */}
          {HOURS.filter((h) => h >= 8 && h <= 21).map((h) => (
            <div key={h} className="grid grid-cols-8 gap-0.5 mb-0.5">
              <div className="text-[9px] text-text-muted text-right pr-1 leading-3 pt-0.5">
                {h}h
              </div>
              {DAYS.map((_, d) => (
                <div
                  key={d}
                  className={`h-3 rounded-sm ${slotMap.get(`${d}-${h}`) ? 'bg-primary/70' : 'bg-surface-2 dark:bg-surface-2-dark'}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming slots */}
      {nextSlots.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-text-secondary dark:text-text-secondary-dark uppercase tracking-wide mb-2">
            Prochains créneaux
          </p>
          <div className="space-y-1.5">
            {nextSlots.map((d, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-text-primary dark:text-text-primary-dark">
                  {format(d, 'EEE d MMM')} à {format(d, 'HH:mm')}
                </span>
                <Badge variant="primary" size="sm">Disponible</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   QR Code Modal
───────────────────────────────────────────────────────── */

function QRModal({ open, onClose, url, displayName }: { open: boolean; onClose: () => void; url: string; displayName: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, url, {
      width: 240,
      margin: 2,
      color: { dark: '#1A1035', light: '#FFFFFF' },
    });
  }, [open, url]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `skillrent-${displayName}.png`;
    a.click();
  };

  const handleShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], `skillrent-${displayName}.png`, { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: `Profil ${displayName}`, url });
        } else {
          await navigator.share({ title: `Profil ${displayName}`, url });
        }
      });
    } catch {
      /* user dismissed share sheet */
    }
  };

  return (
    <Modal isOpen={open} onClose={onClose} title="QR Code du profil" size="sm">
      <div className="flex flex-col items-center gap-5">
        <div className="p-4 bg-white rounded-2xl shadow-inner">
          <canvas ref={canvasRef} className="block" />
        </div>
        <p className="text-sm text-text-secondary dark:text-text-secondary-dark text-center break-all">{url}</p>
        <div className="flex gap-3 w-full">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border dark:border-border-dark hover:bg-surface-2 dark:hover:bg-surface-2-dark text-sm font-medium transition-colors"
          >
            <Download size={15} /> Télécharger
          </motion.button>
          {'share' in navigator && (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleShare}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-medium transition-colors"
            >
              <Share2 size={15} /> Partager
            </motion.button>
          )}
        </div>
      </div>
    </Modal>
  );
}

/* ─────────────────────────────────────────────────────────
   Lightbox
───────────────────────────────────────────────────────── */

function Lightbox({ item, onClose }: { item: LightboxItem; onClose: () => void }) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
      >
        <X size={20} />
      </button>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 25 }}
        className="max-w-4xl max-h-[85vh] w-full"
        onClick={(e) => e.stopPropagation()}
      >
        {item.type === 'image' ? (
          <img src={item.url} alt={item.caption ?? ''} className="w-full h-full object-contain rounded-xl" />
        ) : (
          <video src={item.url} controls autoPlay className="w-full rounded-xl" />
        )}
        {item.caption && (
          <p className="mt-3 text-sm text-white/70 text-center">{item.caption}</p>
        )}
      </motion.div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────
   Skeleton loader
───────────────────────────────────────────────────────── */

function ProfileSkeleton() {
  return (
    <div className="max-w-2xl mx-auto p-4 space-y-5">
      <div className="card p-5 space-y-4">
        <div className="flex items-start gap-4">
          <Skeleton width={96} height={96} rounded="full" />
          <div className="flex-1 space-y-2.5">
            <Skeleton height={22} width="55%" />
            <Skeleton height={14} width="35%" />
            <Skeleton height={14} width="80%" />
            <div className="flex gap-2">
              <Skeleton height={24} width={70} rounded="full" />
              <Skeleton height={24} width={60} rounded="full" />
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} height={40} className="flex-1" rounded="lg" />)}
        </div>
      </div>
      {[1, 2, 3].map((i) => (
        <div key={i} className="card p-5 space-y-3">
          <Skeleton height={18} width="40%" />
          <Skeleton height={12} />
          <Skeleton height={12} width="80%" />
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   Main component
───────────────────────────────────────────────────────── */

export default function PublicProfile() {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation('profile');
  const { user: me } = useAuthStore();
  const qc = useQueryClient();

  /* ── UI state ── */
  const [qrOpen, setQrOpen] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxItem | null>(null);
  const [trustExpanded, setTrustExpanded] = useState(false);
  const [dnaTimeline, setDnaTimeline] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('recent');
  const [skillCategory, setSkillCategory] = useState<string>('');
  const [activeSection, setActiveSection] = useState('hero');

  /* ── Profile ── */
  const { data: profileData, isLoading: profileLoading, isError: profileError } = useQuery({
    queryKey: ['publicProfile', username],
    queryFn: () => api.get(`/users/${username}`).then((r) => r.data.data as PublicUser & { _id: string }),
    enabled: !!username,
    staleTime: 60_000,
  });

  const userId = profileData?._id;

  /* ── Passport (certifications) ── */
  const { data: passport } = useQuery({
    queryKey: ['passport', username],
    queryFn: () => api.get(`/passport/${username}`).then((r) => r.data as SkillPassportData),
    enabled: !!username,
    staleTime: 300_000,
  });

  /* ── Reviews (infinite) ── */
  const {
    data: reviewPages,
    fetchNextPage: fetchMoreReviews,
    hasNextPage: hasMoreReviews,
    isFetchingNextPage: loadingMoreReviews,
  } = useInfiniteQuery({
    queryKey: ['reviews', userId, reviewFilter],
    queryFn: ({ pageParam = 1 }) =>
      api.get(`/reviews/user/${userId}`, {
        params: {
          page: pageParam,
          limit: 10,
          sort: reviewFilter === 'recent' ? '-createdAt' : reviewFilter === 'positive' ? '-dimensions.overall' : 'dimensions.overall',
        },
      }).then((r) => r.data),
    getNextPageParam: (last, all) => (last.hasMore ? all.length + 1 : undefined),
    initialPageParam: 1,
    enabled: !!userId,
  });

  const allReviews: IReview[] = (reviewPages?.pages ?? []).flatMap((p: any) => p.data ?? p.reviews ?? []);

  /* ── Streams ── */
  const { data: streamsData } = useQuery({
    queryKey: ['streams', userId],
    queryFn: () => api.get(`/streams/user/${userId}`).then((r) => r.data),
    enabled: !!userId,
    staleTime: 30_000,
    refetchInterval: 30_000,
  });

  const streams: ISkillStream[] = Array.isArray(streamsData) ? streamsData : streamsData?.data ?? [];
  const liveStream = streams.find((s) => s.status === 'live');
  const replayStreams = streams.filter((s) => s.status === 'ended' || s.status === 'archived').slice(0, 3);

  /* ── Legacy programs ── */
  const { data: legacyData } = useQuery({
    queryKey: ['legacy', userId],
    queryFn: () => api.get('/legacy/programs', { params: { mentorId: userId } }).then((r) => r.data),
    enabled: !!userId,
    staleTime: 120_000,
  });

  const legacyPrograms: ISkillLegacy[] = Array.isArray(legacyData) ? legacyData : legacyData?.data ?? [];

  /* ── Follow mutation ── */
  const isFollowing = me ? (profileData?.followedBy ?? []).includes(me._id) : false;

  const followMutation = useMutation({
    mutationFn: () =>
      isFollowing
        ? api.delete(`/users/${userId}/follow`)
        : api.post(`/users/${userId}/follow`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['publicProfile', username] }),
  });

  /* ── Scroll spy ── */
  useEffect(() => {
    const sections = ['hero', 'dna', 'trust', 'skills', 'stats', 'portfolio', 'stream', 'legacy', 'certs', 'reviews', 'availability'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActiveSection(e.target.id); });
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [profileLoading]);

  /* ── Share ── */
  const profileUrl = `${window.location.origin}/@${username}`;

  const handleShare = async () => {
    try {
      await navigator.share({ title: `${profileData?.displayName} — SkillRent`, url: profileUrl });
    } catch {
      await navigator.clipboard.writeText(profileUrl);
    }
  };

  /* ── Portfolio items from review photos ── */
  const portfolioItems: LightboxItem[] = allReviews
    .flatMap((r) => r.photos.map((url) => ({ url, type: 'image' as const, caption: r.text })))
    .slice(0, 12);

  /* ── Loading / error states ── */
  if (profileLoading) return <ProfileSkeleton />;

  if (profileError || !profileData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-16 h-16 rounded-2xl bg-surface-2 dark:bg-surface-2-dark flex items-center justify-center">
          <Users className="w-8 h-8 text-text-muted" />
        </div>
        <p className="font-semibold text-text-primary dark:text-text-primary-dark">Profil introuvable</p>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary-hover transition-colors"
        >
          Retour
        </button>
      </div>
    );
  }

  const {
    displayName, avatar, bio, skills, trustScore, skillDna,
    isVerified, league, stats, availability,
  } = profileData;

  const isOnline = availability.isAvailableNow;
  const isEnRoute = availability.isEnRoute;
  const leagueColor = LEAGUE_COLORS[league] ?? '#6C3BFF';

  const avgRating = stats.averageRating ?? 0;
  const isSelf = me?._id === userId;

  /* ── Filtered skills ── */
  const filteredSkills: UserSkill[] = skillCategory
    ? skills.filter((s) => s.category === skillCategory)
    : skills;

  const uniqueCategories = [...new Set(skills.map((s) => s.category))];

  /* ─────────────────────────────────────────────────
     Sticky anchor nav
  ───────────────────────────────────────────────── */
  const navItems = [
    { id: 'dna', label: 'DNA' },
    { id: 'trust', label: 'Trust' },
    { id: 'skills', label: 'Skills' },
    { id: 'stats', label: 'Stats' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'stream', label: 'Stream' },
    { id: 'reviews', label: 'Avis' },
    { id: 'availability', label: 'Dispo' },
  ];

  /* ─────────────────────────────────────────────────
     Render
  ───────────────────────────────────────────────── */
  return (
    <>
      {/* Lightbox overlay */}
      <AnimatePresence>
        {lightbox && <Lightbox item={lightbox} onClose={() => setLightbox(null)} />}
      </AnimatePresence>

      {/* QR Modal */}
      <QRModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        url={profileUrl}
        displayName={displayName}
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-2xl mx-auto pb-24"
      >
        {/* ═══════════════════════════════════════════
            1. HERO
        ═══════════════════════════════════════════ */}
        <section id="hero" className="px-4 pt-6 pb-4">
          <Card className="overflow-visible">
            {/* League accent bar */}
            <div
              className="absolute inset-x-0 top-0 h-1 rounded-t-2xl"
              style={{ background: leagueColor }}
            />

            <div className="flex items-start gap-4 pt-2">
              {/* Avatar 96px */}
              <div className="relative flex-shrink-0">
                <div className="w-24 h-24 rounded-full overflow-hidden ring-4 ring-surface dark:ring-surface-dark shadow-xl">
                  {avatar ? (
                    <img src={avatar} alt={displayName} className="w-full h-full object-cover" />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center text-white text-3xl font-bold"
                      style={{ background: `linear-gradient(135deg, #6C3BFF, #3D8EFF)` }}
                    >
                      {displayName[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
                {/* Status indicator */}
                <span
                  className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-white dark:border-surface-dark ${
                    isEnRoute ? 'bg-warning' : isOnline ? 'bg-success' : 'bg-text-muted'
                  }`}
                  title={isEnRoute ? 'En route' : isOnline ? 'Disponible' : 'Hors ligne'}
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-bold text-text-primary dark:text-text-primary-dark leading-tight">
                    {displayName}
                  </h1>
                  {isVerified && <CheckCircle size={16} className="text-primary flex-shrink-0" />}
                  {/* League badge */}
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize"
                    style={{ background: `${leagueColor}20`, color: leagueColor }}
                  >
                    {league}
                  </span>
                </div>

                <p className="text-sm text-text-muted">@{username}</p>

                {bio && (
                  <p className="mt-1.5 text-sm text-text-secondary dark:text-text-secondary-dark line-clamp-2">
                    {bio.slice(0, 120)}
                  </p>
                )}

                {/* Meta badges */}
                <div className="flex flex-wrap items-center gap-2 mt-2.5">
                  {profileData.distance !== undefined && (
                    <span className="flex items-center gap-1 text-xs text-text-muted">
                      <MapPin size={11} />
                      {profileData.distance < 1
                        ? `${Math.round(profileData.distance * 1000)}m`
                        : `${profileData.distance.toFixed(1)}km`}
                    </span>
                  )}
                  {stats.avgResponseTimeMinutes > 0 && (
                    <span className="flex items-center gap-1 text-xs text-text-muted">
                      <Clock size={11} />
                      {stats.avgResponseTimeMinutes < 60
                        ? `~${stats.avgResponseTimeMinutes}min`
                        : `~${Math.round(stats.avgResponseTimeMinutes / 60)}h`}
                    </span>
                  )}
                  {isEnRoute && (
                    <Badge variant="warning" size="sm">En route</Badge>
                  )}
                  {isOnline && !isEnRoute && (
                    <Badge variant="success" size="sm" dot>Disponible</Badge>
                  )}
                  {availability.vacationMode && (
                    <Badge variant="default" size="sm">En vacances</Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 mt-5">
              {!isSelf && (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate(`/messages?to=${userId}`)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
                >
                  <Zap size={15} />
                  Flash Contact
                </motion.button>
              )}

              {!isSelf && me && (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={() => followMutation.mutate()}
                  disabled={followMutation.isPending}
                  className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
                    isFollowing
                      ? 'border-primary/30 bg-primary-light dark:bg-primary/10 text-primary'
                      : 'border-border dark:border-border-dark hover:bg-surface-2 dark:hover:bg-surface-2-dark text-text-secondary dark:text-text-secondary-dark'
                  }`}
                >
                  {isFollowing ? <UserMinus size={15} /> : <UserPlus size={15} />}
                  {isFollowing ? 'Suivi' : 'Suivre'}
                </motion.button>
              )}

              <button
                onClick={handleShare}
                className="p-2.5 rounded-xl border border-border dark:border-border-dark hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors"
                title="Partager"
              >
                <Share2 size={16} className="text-text-secondary dark:text-text-secondary-dark" />
              </button>

              <button
                onClick={() => setQrOpen(true)}
                className="p-2.5 rounded-xl border border-border dark:border-border-dark hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors"
                title="QR Code"
              >
                <QrCode size={16} className="text-text-secondary dark:text-text-secondary-dark" />
              </button>
            </div>
          </Card>
        </section>

        {/* Sticky anchor nav */}
        <div className="sticky top-0 z-30 bg-surface/90 dark:bg-surface-dark/90 backdrop-blur-sm border-b border-border dark:border-border-dark">
          <div className="flex gap-1 overflow-x-auto no-scrollbar px-4 py-2">
            {navItems.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  activeSection === id
                    ? 'bg-primary text-white'
                    : 'text-text-muted hover:text-text-secondary dark:hover:text-text-secondary-dark'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 space-y-5 pt-5">

          {/* ═══════════════════════════════════════════
              2. SKILL DNA
          ═══════════════════════════════════════════ */}
          <Card id="dna">
            <div className="flex items-center justify-between mb-4">
              <SectionTitle id="dna">Skill DNA</SectionTitle>
              <button
                onClick={() => setDnaTimeline(!dnaTimeline)}
                className="flex items-center gap-1 text-xs text-primary font-medium hover:underline"
              >
                <TrendingUp size={12} />
                {dnaTimeline ? 'Masquer' : 'Voir l\'évolution'}
              </button>
            </div>

            <div className="flex flex-col items-center">
              <SkillDNAChart dna={skillDna} size={220} animated showLabels />
            </div>

            <AnimatePresence>
              {dnaTimeline && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 overflow-hidden"
                >
                  <div className="pt-4 border-t border-border dark:border-border-dark">
                    <p className="text-xs text-text-muted text-center mb-3">Évolution de votre ADN (version {skillDna.version})</p>
                    {/* DNA bars per dimension */}
                    {Object.entries(SKILL_CATEGORY_COLORS).map(([cat, color]) => {
                      const val = (skillDna as any)[cat] ?? 0;
                      return (
                        <div key={cat} className="flex items-center gap-2 mb-2">
                          <span className="text-xs w-20 capitalize text-text-muted">{cat}</span>
                          <div className="flex-1 h-2 rounded-full bg-surface-2 dark:bg-surface-2-dark overflow-hidden">
                            <motion.div
                              className="h-full rounded-full"
                              style={{ backgroundColor: color }}
                              initial={{ width: 0 }}
                              animate={{ width: `${val}%` }}
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                            />
                          </div>
                          <span className="text-xs font-semibold w-8 text-right" style={{ color }}>{val}</span>
                        </div>
                      );
                    })}
                    <p className="text-[10px] text-text-muted mt-2 text-center">
                      Généré le {new Date(skillDna.generatedAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>

          {/* ═══════════════════════════════════════════
              3. TRUST METER
          ═══════════════════════════════════════════ */}
          <Card id="trust">
            <div className="flex items-center justify-between mb-4">
              <SectionTitle id="trust">Trust Score</SectionTitle>
              <button
                onClick={() => setTrustExpanded(!trustExpanded)}
                className="flex items-center gap-1 text-xs text-text-muted hover:text-text-secondary transition-colors"
              >
                Détails {trustExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </button>
            </div>

            <div className="flex items-center gap-6">
              <TrustMeter trustScore={trustScore} size="lg" />
              <div className="flex-1 space-y-1.5">
                {Object.entries(TRUST_DIM_LABELS).map(([key, label]) => {
                  const val = (trustScore as any)[key] ?? 0;
                  return (
                    <div key={key} className="flex items-center gap-2">
                      <span className="text-xs text-text-muted w-24">{label}</span>
                      <div className="flex-1 h-1.5 rounded-full bg-surface-2 dark:bg-surface-2-dark overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-primary"
                          initial={{ width: 0 }}
                          animate={{ width: `${val}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
                        />
                      </div>
                      <span className="text-xs font-semibold w-7 text-right text-text-secondary dark:text-text-secondary-dark">{val}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <AnimatePresence>
              {trustExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 pt-4 border-t border-border dark:border-border-dark grid grid-cols-3 gap-3">
                    {Object.entries(TRUST_DIM_LABELS).map(([key, label]) => {
                      const val = (trustScore as any)[key] ?? 0;
                      return (
                        <div key={key} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-surface-2 dark:bg-surface-2-dark">
                          <ProgressRing value={val} size={54} strokeWidth={4} label={label.slice(0, 5)} />
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-text-muted mt-3 text-center">
                    Dernière mise à jour : {new Date(trustScore.lastUpdated).toLocaleDateString('fr-FR')}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>

          {/* ═══════════════════════════════════════════
              4. COMPÉTENCES
          ═══════════════════════════════════════════ */}
          <Card id="skills">
            <SectionTitle id="skills">Compétences</SectionTitle>

            {/* Category filter */}
            {uniqueCategories.length > 1 && (
              <div className="flex gap-1.5 flex-wrap mt-3 mb-4">
                <button
                  onClick={() => setSkillCategory('')}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                    skillCategory === '' ? 'bg-primary text-white' : 'bg-surface-2 dark:bg-surface-2-dark text-text-muted hover:text-text-secondary'
                  }`}
                >
                  Tout
                </button>
                {uniqueCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSkillCategory(skillCategory === cat ? '' : cat)}
                    className="px-3 py-1 rounded-full text-xs font-medium transition-all capitalize"
                    style={
                      skillCategory === cat
                        ? { backgroundColor: SKILL_CATEGORY_COLORS[cat], color: '#fff' }
                        : { backgroundColor: `${SKILL_CATEGORY_COLORS[cat]}20`, color: SKILL_CATEGORY_COLORS[cat] }
                    }
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2 mt-3">
              <AnimatePresence mode="popLayout">
                {filteredSkills.map((skill) => {
                  const color = SKILL_CATEGORY_COLORS[skill.category] ?? '#6C3BFF';
                  return (
                    <motion.div
                      key={skill.name}
                      layout
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                      style={{ backgroundColor: `${color}15`, border: `1px solid ${color}30` }}
                    >
                      <span className="text-sm font-medium" style={{ color }}>{skill.name}</span>
                      <LevelDots level={skill.level} />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              {filteredSkills.length === 0 && (
                <p className="text-sm text-text-muted">Aucune compétence dans cette catégorie.</p>
              )}
            </div>
          </Card>

          {/* ═══════════════════════════════════════════
              5. STATS
          ═══════════════════════════════════════════ */}
          <Card id="stats">
            <SectionTitle id="stats">Statistiques</SectionTitle>

            <div className="grid grid-cols-2 gap-3 mt-4">
              {[
                { label: 'Missions', value: stats.missionsCompleted, icon: <CheckCircle size={16} className="text-success" /> },
                { label: 'Note moyenne', value: avgRating > 0 ? avgRating.toFixed(1) : '—', icon: <Star size={16} className="text-warning fill-warning" /> },
                { label: 'Membre depuis', value: stats.memberSince ? format(new Date(stats.memberSince), 'MMM yyyy') : '—', icon: <Award size={16} className="text-primary" /> },
                { label: 'Taux réponse', value: `${Math.round(stats.responseRate * 100)}%`, icon: <MessageSquare size={16} className="text-info" /> },
              ].map(({ label, value, icon }) => (
                <div key={label} className="flex items-center gap-3 p-3 rounded-xl bg-surface-2 dark:bg-surface-2-dark">
                  {icon}
                  <div>
                    <p className="text-base font-bold text-text-primary dark:text-text-primary-dark leading-none">{value}</p>
                    <p className="text-xs text-text-muted mt-0.5">{label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Eco Score + Streak */}
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-success/10 border border-success/20">
                <Leaf size={16} className="text-success" />
                <div>
                  <p className="text-base font-bold text-success leading-none">{stats.ecoScoreKg.toFixed(1)} kg</p>
                  <p className="text-xs text-text-muted mt-0.5">CO₂ économisé</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-warning/10 border border-warning/20">
                <Flame size={16} className="text-warning" />
                <div>
                  <p className="text-base font-bold text-warning leading-none">{stats.streakDays}j</p>
                  <p className="text-xs text-text-muted mt-0.5">Streak actif</p>
                </div>
              </div>
            </div>
          </Card>

          {/* ═══════════════════════════════════════════
              6. PORTFOLIO
          ═══════════════════════════════════════════ */}
          <Card id="portfolio">
            <SectionTitle id="portfolio">Portfolio</SectionTitle>

            {portfolioItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2 text-text-muted">
                <Image size={32} />
                <p className="text-sm">Aucun média pour l'instant</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1.5 mt-4">
                {portfolioItems.map((item, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setLightbox(item)}
                    className="relative aspect-square rounded-xl overflow-hidden bg-surface-2 dark:bg-surface-2-dark group"
                  >
                    {item.type === 'image' ? (
                      <img src={item.url} alt={item.caption ?? ''} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <>
                        <video src={item.url} className="w-full h-full object-cover" muted />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <Play size={20} className="text-white" />
                        </div>
                      </>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                    {item.type === 'video' && (
                      <span className="absolute top-1.5 right-1.5">
                        <VideoIcon size={12} className="text-white drop-shadow" />
                      </span>
                    )}
                  </motion.button>
                ))}
              </div>
            )}
          </Card>

          {/* ═══════════════════════════════════════════
              7. SKILL STREAM
          ═══════════════════════════════════════════ */}
          <Card id="stream">
            <SectionTitle id="stream">Skill Stream</SectionTitle>

            {/* Live banner */}
            {liveStream && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-4 p-4 rounded-xl bg-danger/10 border border-danger/30 flex items-center gap-3"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-danger animate-pulse" />
                  <span className="text-sm font-bold text-danger">EN DIRECT</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-primary dark:text-text-primary-dark truncate">{liveStream.title}</p>
                  <p className="text-xs text-text-muted">{liveStream.viewerCount} spectateurs</p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate(`/stream/${liveStream._id}`)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-danger text-white text-xs font-bold hover:bg-danger/90 transition-colors"
                >
                  <Radio size={12} /> Rejoindre
                </motion.button>
              </motion.div>
            )}

            {/* Replays */}
            {replayStreams.length > 0 ? (
              <div className="mt-4 space-y-3">
                <p className="text-xs font-semibold text-text-secondary dark:text-text-secondary-dark uppercase tracking-wide">Replays récents</p>
                {replayStreams.map((s) => (
                  <div
                    key={s._id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-surface-2 dark:bg-surface-2-dark cursor-pointer hover:bg-surface-3 dark:hover:bg-surface-3-dark transition-colors"
                    onClick={() => s.replayUrl && setLightbox({ url: s.replayUrl, type: 'video', caption: s.title })}
                  >
                    {s.thumbnailUrl ? (
                      <div className="relative w-16 h-12 rounded-lg overflow-hidden flex-shrink-0">
                        <img src={s.thumbnailUrl} alt={s.title} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <Play size={14} className="text-white" />
                        </div>
                      </div>
                    ) : (
                      <div className="w-16 h-12 rounded-lg bg-surface-3 dark:bg-surface-3-dark flex-shrink-0 flex items-center justify-center">
                        <VideoIcon size={16} className="text-text-muted" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-text-primary dark:text-text-primary-dark truncate">{s.title}</p>
                      <p className="text-xs text-text-muted">
                        {s.duration ? `${Math.round(s.duration / 60)}min` : ''}
                        {s.endedAt ? ` · ${formatDistanceToNow(new Date(s.endedAt), { addSuffix: true })}` : ''}
                      </p>
                    </div>
                    {s.totalTips > 0 && (
                      <span className="text-xs font-semibold text-warning flex-shrink-0">${s.totalTips}</span>
                    )}
                  </div>
                ))}
              </div>
            ) : !liveStream ? (
              <div className="mt-4 flex flex-col items-center justify-center py-8 gap-2 text-text-muted">
                <VideoIcon size={28} />
                <p className="text-sm">Aucun stream pour l'instant</p>
              </div>
            ) : null}
          </Card>

          {/* ═══════════════════════════════════════════
              8. SKILL LEGACY
          ═══════════════════════════════════════════ */}
          {legacyPrograms.length > 0 && (
            <Card id="legacy">
              <div className="flex items-center justify-between mb-4">
                <SectionTitle id="legacy">Skill Legacy</SectionTitle>
                <Badge variant="primary" size="sm">
                  <Users size={10} />
                  {legacyPrograms.reduce((sum, p) => sum + p.currentApprentices.length, 0)} apprentis
                </Badge>
              </div>

              <div className="space-y-3">
                {legacyPrograms.map((program) => (
                  <div
                    key={program._id}
                    className="p-4 rounded-xl border border-border dark:border-border-dark hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-text-primary dark:text-text-primary-dark">{program.title}</p>
                          <span
                            className="text-[10px] px-1.5 py-0.5 rounded-full font-medium capitalize"
                            style={{
                              backgroundColor: `${SKILL_CATEGORY_COLORS[program.category] ?? '#6C3BFF'}20`,
                              color: SKILL_CATEGORY_COLORS[program.category] ?? '#6C3BFF',
                            }}
                          >
                            {program.category}
                          </span>
                        </div>
                        <p className="text-xs text-text-muted mt-1 line-clamp-2">{program.description}</p>
                        <div className="flex items-center gap-4 mt-2">
                          {program.rating && (
                            <div className="flex items-center gap-1">
                              <StarRow value={program.rating} />
                              <span className="text-xs text-text-muted">{program.rating.toFixed(1)}</span>
                            </div>
                          )}
                          <span className="text-xs text-text-muted">
                            {program.currentApprentices.length}/{program.maxApprentices} apprentis
                          </span>
                          <span className="text-xs text-text-muted">{program.durationWeeks}sem.</span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-base font-bold text-text-primary dark:text-text-primary-dark">${program.price}</p>
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          onClick={() => navigate(`/legacy?program=${program._id}`)}
                          className="mt-2 flex items-center gap-1 text-xs text-primary font-medium hover:underline"
                        >
                          Programme <ChevronRight size={10} />
                        </motion.button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* ═══════════════════════════════════════════
              9. CERTIFICATIONS
          ═══════════════════════════════════════════ */}
          {passport?.certifications && passport.certifications.length > 0 && (
            <Card id="certs">
              <SectionTitle id="certs">Certifications Academy</SectionTitle>
              <div className="grid grid-cols-2 gap-3 mt-4">
                {passport.certifications.map((cert, i) => {
                  const color = SKILL_CATEGORY_COLORS[cert.category] ?? '#6C3BFF';
                  return (
                    <motion.div
                      key={i}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-colors"
                      style={{ backgroundColor: `${color}10`, border: `1px solid ${color}25` }}
                    >
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${color}20` }}
                      >
                        <BookOpen size={16} style={{ color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text-primary dark:text-text-primary-dark leading-tight line-clamp-2">
                          {cert.title}
                        </p>
                        <p className="text-[10px] mt-0.5 capitalize" style={{ color }}>{cert.category}</p>
                        <p className="text-[10px] text-text-muted mt-0.5">
                          {cert.passedAt ? format(new Date(cert.passedAt), 'MMM yyyy') : ''}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </Card>
          )}

          {/* ═══════════════════════════════════════════
              10. AVIS
          ═══════════════════════════════════════════ */}
          <Card id="reviews">
            <div className="flex items-center justify-between mb-4">
              <SectionTitle id="reviews">Avis</SectionTitle>
              {allReviews.length > 0 && (
                <div className="flex items-center gap-2">
                  <StarRow value={avgRating} />
                  <span className="text-sm font-bold text-text-primary dark:text-text-primary-dark">{avgRating.toFixed(1)}</span>
                  <span className="text-xs text-text-muted">({allReviews.length})</span>
                </div>
              )}
            </div>

            {/* Star breakdown */}
            {allReviews.length > 0 && (
              <div className="mb-5">
                <RatingBreakdown reviews={allReviews} />
              </div>
            )}

            {/* Filter tabs */}
            <div className="flex gap-2 mb-4">
              {([
                { val: 'recent', label: 'Récents' },
                { val: 'positive', label: '⭐ Positifs' },
                { val: 'critical', label: 'Critiques' },
              ] as { val: ReviewFilter; label: string }[]).map(({ val, label }) => (
                <button
                  key={val}
                  onClick={() => setReviewFilter(val)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    reviewFilter === val ? 'bg-primary text-white' : 'bg-surface-2 dark:bg-surface-2-dark text-text-muted hover:text-text-secondary'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Review list */}
            {allReviews.length === 0 ? (
              <div className="py-10 text-center text-text-muted">
                <Star size={28} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm">Aucun avis pour l'instant</p>
              </div>
            ) : (
              <div className="space-y-4">
                {allReviews.map((review) => {
                  const overall = (review.dimensions as any).overall ?? 3;
                  return (
                    <motion.div
                      key={review._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-xl bg-surface-2 dark:bg-surface-2-dark"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <StarRow value={overall} />
                          <span className="text-xs text-text-muted">
                            {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
                          </span>
                          {review.isVerified && (
                            <CheckCircle size={11} className="text-success" title="Avis vérifié" />
                          )}
                        </div>
                        {review.showcasePhotoUrl && (
                          <button onClick={() => setLightbox({ url: review.showcasePhotoUrl!, type: 'image' })}>
                            <Image size={14} className="text-text-muted hover:text-primary transition-colors" />
                          </button>
                        )}
                      </div>

                      <p className="text-sm text-text-secondary dark:text-text-secondary-dark leading-relaxed">
                        {review.text}
                      </p>

                      {/* Review photos */}
                      {review.photos.length > 0 && (
                        <div className="flex gap-1.5 mt-2">
                          {review.photos.slice(0, 3).map((url, pi) => (
                            <button
                              key={pi}
                              onClick={() => setLightbox({ url, type: 'image' })}
                              className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0"
                            >
                              <img src={url} alt="" className="w-full h-full object-cover" loading="lazy" />
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Owner reply */}
                      {review.reply && (
                        <div className="mt-3 pl-3 border-l-2 border-primary/30">
                          <p className="text-xs font-semibold text-primary mb-0.5">Réponse de {displayName}</p>
                          <p className="text-xs text-text-secondary dark:text-text-secondary-dark">{review.reply}</p>
                        </div>
                      )}
                    </motion.div>
                  );
                })}

                {/* Load more */}
                {hasMoreReviews && (
                  <div className="flex justify-center pt-2">
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={() => fetchMoreReviews()}
                      disabled={loadingMoreReviews}
                      className="px-5 py-2 rounded-xl border border-border dark:border-border-dark text-sm text-text-secondary dark:text-text-secondary-dark hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors"
                    >
                      {loadingMoreReviews ? (
                        <span className="flex items-center gap-2">
                          <span className="w-3.5 h-3.5 border-2 border-text-muted/30 border-t-text-muted rounded-full animate-spin" />
                          Chargement…
                        </span>
                      ) : 'Voir plus d\'avis'}
                    </motion.button>
                  </div>
                )}
              </div>
            )}
          </Card>

          {/* ═══════════════════════════════════════════
              11. DISPONIBILITÉ
          ═══════════════════════════════════════════ */}
          <Card id="availability">
            <div className="flex items-center justify-between mb-4">
              <SectionTitle id="availability">Disponibilité</SectionTitle>
              {!isSelf && (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate(`/futures?skillee=${userId}`)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors"
                >
                  <Calendar size={12} />
                  Réserver en avance
                </motion.button>
              )}
            </div>

            {(availability as any).vacationMode ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2 text-text-muted">
                <Calendar size={24} className="opacity-40" />
                <p className="text-sm font-medium">En vacances</p>
                {(availability as any).vacationMessage && (
                  <p className="text-xs text-center max-w-xs">{(availability as any).vacationMessage}</p>
                )}
                {(availability as any).vacationUntil && (
                  <p className="text-xs text-text-muted">
                    Retour le {new Date((availability as any).vacationUntil).toLocaleDateString('fr-FR')}
                  </p>
                )}
              </div>
            ) : (
              <AvailabilityCalendar schedule={(availability as any).schedule ?? []} />
            )}
          </Card>

        </div>
      </motion.div>
    </>
  );
}
