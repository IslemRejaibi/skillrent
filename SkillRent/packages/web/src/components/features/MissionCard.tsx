import { memo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Users, Zap, Repeat, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { MissionCard as IMissionCard } from '@skill-rent/shared';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { ExpiryBar } from '../ui/ExpiryBar';
import { SKILL_CATEGORY_COLORS } from '@skill-rent/shared';
import { formatDistanceToNow } from 'date-fns';

interface MissionCardProps {
  mission: IMissionCard;
  isNew?: boolean;
}

type UrgencyKey = 'urgent' | 'today' | 'week' | 'planned';

const urgencyConfig: Record<UrgencyKey, { label: string; variant: 'danger' | 'warning' | 'default' | 'success' }> = {
  urgent: { label: 'Urgent', variant: 'danger' },
  today:  { label: 'Today',  variant: 'warning' },
  week:   { label: 'This Week', variant: 'default' },
  planned:{ label: 'Planned', variant: 'success' },
};

export const MissionCard = memo(({ mission, isNew }: MissionCardProps) => {
  const { t } = useTranslation('missions');

  const categoryColor = SKILL_CATEGORY_COLORS[mission.category as string] ?? '#6C3BFF';
  const urgency = urgencyConfig[(mission.urgency as UrgencyKey)] ?? urgencyConfig.today;

  /* Safe budget — effectiveAmount may be absent on older documents */
  const displayAmount = mission.budget?.effectiveAmount ?? mission.budget?.amount ?? 0;
  const currency      = mission.budget?.currency ?? '$';
  const isHourly      = mission.budget?.type === 'hourly';

  const isSquad = mission.missionType === 'squad';

  return (
    <motion.div
      layout
      initial={isNew ? { opacity: 0, y: -8, scale: 0.98 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ scale: 1.01, boxShadow: '0 8px 32px rgba(108,59,255,0.10)' }}
      transition={{ duration: 0.25 }}
      className={`card p-4 cursor-pointer group ${isNew ? 'ring-2 ring-primary/30' : ''}`}
    >
      <Link to={`/missions/${mission._id}`} className="block space-y-3">

        {/* Header row */}
        <div className="flex items-start gap-3">
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105"
            style={{ background: `${categoryColor}20` }}
          >
            <span className="text-base font-bold" style={{ color: categoryColor }}>
              {mission.category?.[0]?.toUpperCase() ?? '?'}
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-text-primary dark:text-text-primary-dark text-base leading-tight truncate group-hover:text-primary transition-colors">
              {mission.title}
            </h3>
            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
              <Badge variant={urgency.variant} size="sm">{urgency.label}</Badge>

              {mission.isSurge && (mission.surgeMultiplier ?? 1) > 1 && (
                <Badge variant="warning" size="sm">
                  <Zap size={10} />
                  ×{(mission.surgeMultiplier ?? 1).toFixed(1)}
                </Badge>
              )}
              {mission.isSwap && (
                <Badge variant="primary" size="sm">
                  <Repeat size={10} />
                  {t('swap', 'Swap')}
                </Badge>
              )}
              {isSquad && (
                <Badge variant="info" size="sm">
                  <Users size={10} />
                  {t('squad', 'Squad')}
                </Badge>
              )}
              {mission.isSolidarity && (
                <Badge variant="success" size="sm">
                  <Shield size={10} />
                  {t('solidarity', 'Solidarity')}
                </Badge>
              )}
            </div>
          </div>

          {/* Budget */}
          <div className="text-right flex-shrink-0">
            <p className="text-lg font-bold text-text-primary dark:text-text-primary-dark leading-none">
              {currency}{displayAmount.toFixed(0)}
            </p>
            {isHourly && (
              <p className="text-[10px] text-text-muted mt-0.5">/hr</p>
            )}
          </div>
        </div>

        {/* Expiry bar */}
        {mission.expiresAt && (
          <ExpiryBar
            expiresAt={mission.expiresAt}
            createdAt={mission.createdAt}
            urgency={mission.urgency}
          />
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-text-muted">
          <div className="flex items-center gap-3">
            {mission.distance !== undefined && (
              <span className="flex items-center gap-1 text-xs">
                <MapPin size={11} />
                {mission.distance < 1
                  ? `${Math.round(mission.distance * 1000)}m`
                  : `${mission.distance.toFixed(1)}km`}
              </span>
            )}
            <span className="flex items-center gap-1 text-xs">
              <Clock size={11} />
              {formatDistanceToNow(new Date(mission.createdAt), { addSuffix: true })}
            </span>
          </div>

          {(mission.viewerCount ?? 0) > 0 && (
            <span className="flex items-center gap-1 text-xs text-primary font-medium">
              <Users size={11} />
              {mission.viewerCount}
            </span>
          )}
        </div>

        {/* Seeker row — only when populated */}
        {mission.seeker && (
          <div className="flex items-center gap-2 pt-2 border-t border-border dark:border-border-dark">
            <Avatar src={mission.seeker.avatar} name={mission.seeker.displayName} size="xs" />
            <span className="text-xs text-text-muted flex-1 truncate">{mission.seeker.displayName}</span>
            {(mission.seeker.trustScore?.total ?? 0) > 0 && (
              <span
                className="text-xs font-semibold"
                style={{ color: (mission.seeker.trustScore.total) >= 85 ? '#FFD600' : '#00C896' }}
              >
                {mission.seeker.trustScore.total}
              </span>
            )}
          </div>
        )}
      </Link>
    </motion.div>
  );
});

MissionCard.displayName = 'MissionCard';
