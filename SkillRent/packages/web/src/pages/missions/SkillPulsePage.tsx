import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  Search, Filter, MapIcon, List, Plus, TrendingUp,
  X, SlidersHorizontal, Zap, RefreshCw,
} from 'lucide-react';
import { MissionCard } from '../../components/features/MissionCard';
import { MissionCardSkeleton } from '../../components/ui/Skeleton';
import { useMissionFeed } from '../../hooks/useMissions';
import { useGeolocation } from '../../hooks/useGeolocation';
import { getSocket } from '../../services/socket.service';
import type { MissionCard as IMissionCard, MissionFilters, MissionUrgency, SkillCategory, IMission } from '@skill-rent/shared';
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll';


/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const CATEGORIES: { value: string; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'tech', label: 'Tech' },
  { value: 'design', label: 'Design' },
  { value: 'education', label: 'Education' },
  { value: 'home', label: 'Home' },
  { value: 'health', label: 'Health' },
  { value: 'music', label: 'Music' },
  { value: 'culinary', label: 'Culinary' },
  { value: 'sport', label: 'Sport' },
  { value: 'legal', label: 'Legal' },
];

const URGENCIES: { value: string; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'planned', label: 'Planned' },
];

/* ------------------------------------------------------------------ */
/*  Prophecy placeholder                                               */
/* ------------------------------------------------------------------ */

function ProphecyView() {
  const { t } = useTranslation('missions');
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 gap-4 text-center"
    >
      <div className="w-16 h-16 rounded-2xl bg-primary-light dark:bg-primary/10 flex items-center justify-center">
        <TrendingUp className="w-8 h-8 text-primary" />
      </div>
      <h3 className="font-bold text-lg text-text-primary dark:text-text-primary-dark">
        {t('pulse.prophecyTitle', 'Skill Prophecy')}
      </h3>
      <p className="text-sm text-text-secondary dark:text-text-secondary-dark max-w-xs">
        {t('pulse.prophecyDesc', '7-day AI demand forecast for your area — activate your location to see predictions.')}
      </p>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Map placeholder (lazy-loaded SkillMap would go here)              */
/* ------------------------------------------------------------------ */

function MapView({ lat, lng }: { lat: number | null; lng: number | null }) {
  const { t } = useTranslation('missions');

  if (!lat || !lng) {
    return (
      <div className="h-[60vh] rounded-2xl bg-surface-2 dark:bg-surface-2-dark flex flex-col items-center justify-center gap-3">
        <MapIcon className="w-12 h-12 text-text-muted" />
        <p className="text-sm text-text-muted">{t('pulse.enableLocation', 'Enable location to see the map')}</p>
      </div>
    );
  }

  /* Lazy Leaflet to avoid SSR issues */
  const { SkillMap } = require('../../components/features/SkillMap');
  return (
    <div className="h-[60vh] rounded-2xl overflow-hidden">
      <SkillMap pins={[]} center={[lat, lng]} zoom={14} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Filter drawer                                                      */
/* ------------------------------------------------------------------ */

interface FilterState {
  urgency: string;
  minBudget: string;
  maxBudget: string;
  availableNow: boolean;
  isSwap: boolean;
  isSquad: boolean;
  isSurge: boolean;
  maxDistance: string;
}

const defaultFilters: FilterState = {
  urgency: '', minBudget: '', maxBudget: '', availableNow: false,
  isSwap: false, isSquad: false, isSurge: false, maxDistance: '',
};

function FilterDrawer({
  open, onClose, filters, onChange,
}: {
  open: boolean;
  onClose: () => void;
  filters: FilterState;
  onChange: (f: FilterState) => void;
}) {
  const { t } = useTranslation('missions');
  const [local, setLocal] = useState(filters);

  useEffect(() => { setLocal(filters); }, [filters]);

  const apply = () => { onChange(local); onClose(); };
  const reset = () => { setLocal(defaultFilters); onChange(defaultFilters); onClose(); };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/40 z-40"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed right-0 top-0 h-full w-80 bg-surface dark:bg-surface-dark shadow-xl z-50 flex flex-col"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 260 }}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-border dark:border-border-dark">
              <h3 className="font-bold text-text-primary dark:text-text-primary-dark">
                {t('pulse.filters', 'Filters')}
              </h3>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-2 dark:hover:bg-surface-2-dark">
                <X className="w-4 h-4 text-text-muted" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Urgency */}
              <div>
                <p className="text-xs font-semibold text-text-secondary dark:text-text-secondary-dark uppercase tracking-wide mb-2">
                  {t('pulse.urgency', 'Urgency')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {URGENCIES.map((u) => (
                    <button key={u.value}
                      onClick={() => setLocal({ ...local, urgency: u.value })}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all
                        ${local.urgency === u.value ? 'bg-primary text-white' : 'bg-surface-2 dark:bg-surface-2-dark text-text-secondary dark:text-text-secondary-dark'}`}
                    >{u.label}</button>
                  ))}
                </div>
              </div>

              {/* Budget */}
              <div>
                <p className="text-xs font-semibold text-text-secondary dark:text-text-secondary-dark uppercase tracking-wide mb-2">
                  {t('pulse.budget', 'Budget')}
                </p>
                <div className="flex gap-2">
                  <input type="number" placeholder="Min" value={local.minBudget}
                    onChange={(e) => setLocal({ ...local, minBudget: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-lg bg-surface-2 dark:bg-surface-2-dark text-sm outline-none text-text-primary dark:text-text-primary-dark" />
                  <input type="number" placeholder="Max" value={local.maxBudget}
                    onChange={(e) => setLocal({ ...local, maxBudget: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-lg bg-surface-2 dark:bg-surface-2-dark text-sm outline-none text-text-primary dark:text-text-primary-dark" />
                </div>
              </div>

              {/* Distance */}
              <div>
                <p className="text-xs font-semibold text-text-secondary dark:text-text-secondary-dark uppercase tracking-wide mb-2">
                  {t('pulse.maxDistance', 'Max distance (km)')}
                </p>
                <input type="number" placeholder="e.g. 5" value={local.maxDistance}
                  onChange={(e) => setLocal({ ...local, maxDistance: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-surface-2 dark:bg-surface-2-dark text-sm outline-none text-text-primary dark:text-text-primary-dark" />
              </div>

              {/* Toggles */}
              <div className="space-y-3">
                {[
                  { key: 'availableNow' as const, label: t('pulse.availableNow', 'Available now') },
                  { key: 'isSwap' as const,       label: t('pulse.swapOnly', 'Swap only') },
                  { key: 'isSquad' as const,      label: t('pulse.squadOnly', 'Squad missions') },
                  { key: 'isSurge' as const,      label: t('pulse.surgeOnly', 'Surge zones') },
                ].map(({ key, label }) => (
                  <label key={key} className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm text-text-primary dark:text-text-primary-dark">{label}</span>
                    <div
                      onClick={() => setLocal({ ...local, [key]: !local[key] })}
                      className={`w-10 h-5 rounded-full transition-colors relative ${local[key] ? 'bg-primary' : 'bg-surface-3 dark:bg-surface-3-dark'}`}
                    >
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${local[key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="px-5 py-4 border-t border-border dark:border-border-dark flex gap-2">
              <button onClick={reset}
                className="flex-1 py-2.5 rounded-xl border border-border dark:border-border-dark text-sm font-medium text-text-secondary dark:text-text-secondary-dark hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors">
                {t('pulse.reset', 'Reset')}
              </button>
              <button onClick={apply}
                className="flex-1 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-medium transition-colors">
                {t('pulse.apply', 'Apply')}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page                                                          */
/* ------------------------------------------------------------------ */

export default function SkillPulsePage() {
  const { t } = useTranslation('missions');
  const navigate = useNavigate();
  const { lat, lng, request: requestLocation } = useGeolocation();

  const [view, setView]       = useState<'feed' | 'map' | 'prophecy'>('feed');
  const [category, setCategory] = useState('');
  const [search, setSearch]   = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [advFilters, setAdvFilters] = useState<FilterState>(defaultFilters);
  const [newMissions, setNewMissions] = useState<IMissionCard[]>([]);

  /* Build API filter params */
  const apiFilters: MissionFilters = {
    ...(category ? { category: category as SkillCategory } : {}),
    ...(advFilters.urgency ? { urgency: advFilters.urgency as MissionUrgency } : {}),
    ...(advFilters.minBudget ? { minBudget: Number(advFilters.minBudget) } : {}),
    ...(advFilters.maxBudget ? { maxBudget: Number(advFilters.maxBudget) } : {}),
    ...(advFilters.maxDistance ? { maxDistance: Number(advFilters.maxDistance) } : {}),
    ...(advFilters.availableNow ? { availableNow: true } : {}),
    ...(advFilters.isSwap ? { isSwap: true } : {}),
    ...(advFilters.isSquad ? { isSquad: true } : {}),
    ...(advFilters.isSurge ? { isSurge: true } : {}),
    ...(lat && lng ? { lat, lng } : {}),
    limit: 20,
  };

  const {
    data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError, refetch,
  } = useMissionFeed(apiFilters);

  /* Flatten pages */
  const missions: IMissionCard[] = (data?.pages ?? []).flatMap(
    (page: any) => page?.missions ?? []
  );

  /* Infinite scroll sentinel */
  const setSentinel = useInfiniteScroll(
    () => { if (hasNextPage && !isFetchingNextPage) fetchNextPage(); },
    !!hasNextPage,
    isFetchingNextPage,
  );

  /* Client-side search filter */
  const filtered = search.trim()
    ? missions.filter((m) => m.title.toLowerCase().includes(search.toLowerCase()))
    : missions;

  /* Socket — real-time new missions */
  useEffect(() => {
    const socket = getSocket();
    if (!socket.connected) return;

    const onNew = (mission: IMission) => {
      const card = mission as unknown as IMissionCard;
      setNewMissions((prev) => [card, ...prev.slice(0, 4)]);
    };

    socket.on('mission_new', onNew);
    return () => { socket.off('mission_new', onNew); };
  }, []);

  /* Request location on mount */
  useEffect(() => { requestLocation(); }, [requestLocation]);

  /* Active filter count for badge */
  const activeFilterCount = [
    advFilters.urgency, advFilters.minBudget, advFilters.maxBudget, advFilters.maxDistance,
    advFilters.availableNow, advFilters.isSwap, advFilters.isSquad, advFilters.isSurge,
  ].filter(Boolean).length;

  const dismissNew = useCallback((id: string) => {
    setNewMissions((prev) => prev.filter((m) => m._id !== id));
  }, []);

  /* ---------------------------------------------------------------- */

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col">

      {/* ===== Header ===== */}
      <div className="px-6 pt-6 pb-4 space-y-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">
            {t('pulse.title', 'Skill Pulse')}
          </h1>
          <div className="flex items-center gap-2 bg-surface-2 dark:bg-surface-2-dark rounded-xl p-1">
            {[
              { id: 'feed'     as const, icon: List,       label: 'Feed' },
              { id: 'map'      as const, icon: MapIcon,    label: 'Map' },
              { id: 'prophecy' as const, icon: TrendingUp, label: 'Prophecy' },
            ].map((v) => (
              <button key={v.id} onClick={() => setView(v.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                  ${view === v.id ? 'bg-primary text-white shadow-sm' : 'text-text-secondary dark:text-text-secondary-dark hover:text-text-primary dark:hover:text-text-primary-dark'}`}>
                <v.icon className="w-4 h-4" />{v.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search + filter button */}
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center gap-3 px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <Search className="w-4 h-4 text-text-muted flex-shrink-0" />
            <input type="text" value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('pulse.search', 'Search missions...')}
              className="flex-1 bg-transparent outline-none text-sm text-text-primary dark:text-text-primary-dark placeholder:text-text-muted" />
            {search && (
              <button onClick={() => setSearch('')} className="text-text-muted hover:text-text-secondary transition-colors">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            onClick={() => setFilterOpen(true)}
            className="relative p-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors"
            aria-label="Filters"
          >
            <SlidersHorizontal className="w-4 h-4 text-text-muted" />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-white text-[9px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          <button
            onClick={() => refetch()}
            className="p-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors"
            aria-label="Refresh"
          >
            <RefreshCw className="w-4 h-4 text-text-muted" />
          </button>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORIES.map((cat) => (
            <button key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all
                ${category === cat.value
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-surface-2 dark:bg-surface-2-dark text-text-secondary dark:text-text-secondary-dark hover:bg-surface-3 dark:hover:bg-surface-3-dark'}`}>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* ===== Real-time new mission banners ===== */}
      <AnimatePresence>
        {newMissions.map((m) => (
          <motion.div key={m._id}
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-6 mb-1 overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-primary-light dark:bg-primary/10 border border-primary/20">
              <Zap className="w-4 h-4 text-primary flex-shrink-0" />
              <span className="flex-1 text-sm text-primary font-medium truncate">
                {t('pulse.newMission', 'New')} · {m.title}
              </span>
              <button
                onClick={() => navigate(`/missions/${m._id}`)}
                className="text-xs font-semibold text-primary hover:underline flex-shrink-0"
              >{t('pulse.view', 'View')}</button>
              <button onClick={() => dismissNew(m._id)} className="text-primary/60 hover:text-primary">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* ===== Content ===== */}
      <div className="flex-1 overflow-y-auto px-6 pb-28">
        {view === 'prophecy' ? (
          <ProphecyView />
        ) : view === 'map' ? (
          <MapView lat={lat} lng={lng} />
        ) : (
          /* Feed */
          <div className="space-y-3 pt-2">
            {isError && (
              <div className="py-10 text-center">
                <p className="text-text-muted text-sm mb-3">{t('pulse.loadError', 'Failed to load missions')}</p>
                <button
                  onClick={() => refetch()}
                  className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary-hover transition-colors"
                >
                  {t('pulse.retry', 'Retry')}
                </button>
              </div>
            )}

            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => <MissionCardSkeleton key={i} />)
            ) : filtered.length === 0 ? (
              <div className="py-20 text-center">
                <div className="w-14 h-14 rounded-2xl bg-surface-2 dark:bg-surface-2-dark flex items-center justify-center mx-auto mb-4">
                  <Search className="w-6 h-6 text-text-muted" />
                </div>
                <p className="font-semibold text-text-primary dark:text-text-primary-dark">
                  {t('pulse.noMissions', 'No missions found')}
                </p>
                <p className="text-sm text-text-muted mt-1">
                  {t('pulse.noMissionsHint', 'Try adjusting your filters or be the first to post one!')}
                </p>
                <button
                  onClick={() => navigate('/missions/new')}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary-hover transition-colors"
                >
                  {t('pulse.postMission', 'Post a Mission')}
                </button>
              </div>
            ) : (
              <>
                {filtered.map((m) => (
                  <MissionCard key={m._id} mission={m} />
                ))}

                {/* Infinite scroll sentinel */}
                <div ref={setSentinel} className="py-2 flex justify-center">
                  {isFetchingNextPage && (
                    <div className="flex items-center gap-2 text-xs text-text-muted">
                      <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                      {t('pulse.loading', 'Loading more...')}
                    </div>
                  )}
                  {!hasNextPage && filtered.length > 0 && (
                    <p className="text-xs text-text-muted py-2">
                      {t('pulse.allLoaded', 'All missions loaded')}
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* ===== FAB — Post new mission ===== */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => navigate('/missions/new')}
        className="fixed bottom-6 right-6 flex items-center gap-2 px-5 h-12 rounded-2xl bg-accent hover:bg-accent-hover text-text-primary font-semibold shadow-xl z-50 transition-colors"
        aria-label={t('pulse.postMission', 'Post a Mission')}
      >
        <Plus className="w-5 h-5" />
        <span className="text-sm">{t('pulse.post', 'Post')}</span>
      </motion.button>

      {/* ===== Filter drawer ===== */}
      <FilterDrawer
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        filters={advFilters}
        onChange={setAdvFilters}
      />
    </motion.div>
  );
}
