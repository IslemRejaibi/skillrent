import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Shield, Download, QrCode, ExternalLink, Award, Star, CheckCircle } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { ProgressRing } from '../../components/ui/ProgressRing';

export default function SkillPassportPage() {
  const { t } = useTranslation('skillPassport');

  const passport = {
    displayName: 'Sarah Mitchell', username: 'sarah_m', trustScore: 87, missionsCompleted: 24,
    avgRating: 4.8, memberSince: 'January 2025', certifications: ['React Advanced', 'First Aid'],
    badges: ['Top Skillee', 'Eco Champion', 'Speed Responder'],
    skills: [
      { name: 'Tech', level: 85 }, { name: 'Music', level: 72 }, { name: 'Education', level: 65 },
    ],
    lastUpdated: 'Today',
    verificationUrl: 'skillrent.app/passport/@sarah_m',
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{t('title', 'Skill Passport')}</h1>
          <p className="text-text-secondary dark:text-text-secondary-dark mt-1">Your portable verified reputation</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border dark:border-border-dark text-sm font-medium text-text-secondary hover:bg-surface-2 transition-colors">
            <Download className="w-4 h-4" />PDF
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border dark:border-border-dark text-sm font-medium text-text-secondary hover:bg-surface-2 transition-colors">
            <ExternalLink className="w-4 h-4" />Share
          </button>
        </div>
      </div>

      {/* Passport card */}
      <Card className="bg-gradient-to-br from-primary/5 to-primary/10 dark:from-primary/10 dark:to-primary/20 border-primary/20">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-white text-2xl font-bold">S</div>
          <div>
            <h2 className="text-xl font-bold text-text-primary dark:text-text-primary-dark">{passport.displayName}</h2>
            <p className="text-sm text-text-muted">@{passport.username}</p>
            <div className="flex items-center gap-1 mt-1 text-xs text-success"><CheckCircle className="w-3 h-3" />Verified Identity</div>
          </div>
          <div className="ml-auto">
            <QrCode className="w-16 h-16 text-primary/30" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <ProgressRing value={passport.trustScore} size={56} strokeWidth={4} />
            <p className="text-xs text-text-muted mt-1">Trust</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{passport.missionsCompleted}</p>
            <p className="text-xs text-text-muted">Missions</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-text-primary dark:text-text-primary-dark flex items-center justify-center gap-1"><Star className="w-4 h-4 text-accent" />{passport.avgRating}</p>
            <p className="text-xs text-text-muted">Rating</p>
          </div>
        </div>

        {/* Certifications */}
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Certifications</h3>
          <div className="flex flex-wrap gap-2">
            {passport.certifications.map((c) => (
              <span key={c} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-success-light dark:bg-success/20 text-success text-xs font-medium">
                <Award className="w-3 h-3" />{c}
              </span>
            ))}
          </div>
        </div>

        {/* Badges */}
        <div>
          <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Badges</h3>
          <div className="flex flex-wrap gap-2">
            {passport.badges.map((b) => (
              <span key={b} className="px-3 py-1.5 rounded-full bg-primary-light dark:bg-primary/10 text-primary text-xs font-medium">{b}</span>
            ))}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-primary/10">
          <p className="text-xs text-text-muted text-center">{passport.verificationUrl} · Updated {passport.lastUpdated}</p>
        </div>
      </Card>
    </motion.div>
  );
}
