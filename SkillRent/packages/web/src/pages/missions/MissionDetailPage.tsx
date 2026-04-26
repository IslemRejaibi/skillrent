import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Clock, DollarSign, User, MessageSquare, Star, Users, Shield } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { SurgeBadge } from '../../components/ui/SurgeBadge';
import { ExpiryBar } from '../../components/ui/ExpiryBar';

export default function MissionDetailPage() {
  const { t } = useTranslation('missions');
  const { id } = useParams();

  const mission = {
    _id: id, title: 'Fix React Native build errors', description: 'My React Native app is crashing on iOS build after updating Expo SDK. Need someone experienced with Expo and Xcode to debug the build pipeline and fix the issues. Should take about 2 hours.',
    category: 'tech', budget: { amount: 80, type: 'fixed' }, urgency: 'urgent',
    location: { address: '15 Rue de Rivoli, Paris' }, distance: 1.2,
    seeker: { username: 'john_dev', displayName: 'John Developer', avatar: '', trustScore: 72 },
    viewCount: 14, surgeMultiplier: 1.5, isSquad: false,
    createdAt: new Date(Date.now() - 300000).toISOString(),
    expiresAt: new Date(Date.now() + 3600000).toISOString(),
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto p-6 space-y-6">
      <Link to="/missions" className="inline-flex items-center gap-2 text-sm text-text-secondary dark:text-text-secondary-dark hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" />{t('detail.back', 'Back to feed')}
      </Link>

      <Card>
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-danger-light text-danger">{mission.urgency.toUpperCase()}</span>
              {mission.isSquad && <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-info-light text-info flex items-center gap-1"><Users className="w-3 h-3" />Squad</span>}
              {mission.surgeMultiplier > 1 && <SurgeBadge multiplier={mission.surgeMultiplier} level="high" size="sm" />}
            </div>
            <h1 className="text-xl font-bold text-text-primary dark:text-text-primary-dark">{mission.title}</h1>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary">€{mission.budget.amount}</p>
            <p className="text-xs text-text-muted">{mission.budget.type}</p>
          </div>
        </div>

        <ExpiryBar expiresAt={mission.expiresAt} createdAt={mission.createdAt} urgency={mission.urgency} />

        <p className="mt-4 text-text-secondary dark:text-text-secondary-dark leading-relaxed">{mission.description}</p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          {[
            { icon: MapPin, label: mission.location.address, sub: `${mission.distance} km` },
            { icon: Clock, label: 'Posted 5 min ago', sub: `${mission.viewCount} viewing` },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-surface-2 dark:bg-surface-2-dark">
              <item.icon className="w-5 h-5 text-text-muted flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-sm text-text-primary dark:text-text-primary-dark truncate">{item.label}</p>
                <p className="text-xs text-text-muted">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Seeker info */}
      <Card>
        <h3 className="text-sm font-semibold text-text-secondary dark:text-text-secondary-dark mb-3">{t('detail.postedBy', 'Posted by')}</h3>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary-light dark:bg-primary/20 flex items-center justify-center">
            <User className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-text-primary dark:text-text-primary-dark">{mission.seeker.displayName}</p>
            <p className="text-sm text-text-muted">@{mission.seeker.username}</p>
          </div>
          <div className="flex items-center gap-1 text-sm">
            <Shield className="w-4 h-4 text-success" />
            <span className="font-medium text-text-primary dark:text-text-primary-dark">{mission.seeker.trustScore}</span>
          </div>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        <motion.button whileTap={{ scale: 0.97 }}
          className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold transition-colors">
          <Star className="w-5 h-5" />{t('detail.accept', 'Accept Mission')}
        </motion.button>
        <motion.button whileTap={{ scale: 0.97 }}
          className="flex items-center justify-center gap-2 px-6 py-4 rounded-xl border border-border dark:border-border-dark hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors">
          <MessageSquare className="w-5 h-5 text-text-secondary" />
        </motion.button>
      </div>
    </motion.div>
  );
}
