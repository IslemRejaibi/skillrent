import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { MapPin, Star, Clock, MessageSquare, UserPlus, Share2, QrCode, Award, Leaf, Video, BookOpen, Shield } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { EcoScoreBadge } from '../../components/ui/EcoScoreBadge';

export default function ProfilePage() {
  const { t } = useTranslation('profile');
  const { username } = useParams();

  const user = {
    displayName: username ? `@${username}` : 'Sarah Mitchell', username: username || 'sarah_m',
    bio: 'Full-stack developer & music teacher. I love helping people learn new skills.', avatar: '',
    trustScore: 87, league: 'Gold', missionsCompleted: 24, avgRating: 4.8, memberSince: 'Jan 2025',
    responseTime: '4 min', ecoScore: 23.5, streak: 12,
    skills: [
      { category: 'tech', level: 85, color: '#3D8EFF' }, { category: 'music', level: 72, color: '#9B59B6' },
      { category: 'education', level: 65, color: '#00C896' },
    ],
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto p-6 space-y-6">
      {/* Header card */}
      <Card>
        <div className="flex items-start gap-4">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            {user.displayName.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-text-primary dark:text-text-primary-dark">{user.displayName}</h1>
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-success-light text-success">Online</span>
            </div>
            <p className="text-sm text-text-muted">@{user.username}</p>
            <p className="mt-2 text-sm text-text-secondary dark:text-text-secondary-dark">{user.bio}</p>
            <div className="flex items-center gap-4 mt-3">
              <EcoScoreBadge co2SavedKg={user.ecoScore} size="sm" />
              <span className="flex items-center gap-1 text-xs text-text-muted"><MapPin className="w-3 h-3" />2.1 km</span>
              <span className="flex items-center gap-1 text-xs text-text-muted"><Clock className="w-3 h-3" />{user.responseTime}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <motion.button whileTap={{ scale: 0.97 }} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors">
            <MessageSquare className="w-4 h-4" />{t('flashContact', 'Flash Contact')}
          </motion.button>
          <button className="px-4 py-2.5 rounded-xl border border-border dark:border-border-dark hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors">
            <UserPlus className="w-4 h-4 text-text-secondary" />
          </button>
          <button className="px-4 py-2.5 rounded-xl border border-border dark:border-border-dark hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors">
            <Share2 className="w-4 h-4 text-text-secondary" />
          </button>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Trust', value: user.trustScore, icon: Shield },
          { label: 'Missions', value: user.missionsCompleted, icon: Star },
          { label: 'Rating', value: user.avgRating, icon: Star },
          { label: 'Streak', value: `${user.streak}d`, icon: Award },
        ].map((s) => (
          <Card key={s.label} padding="sm" className="text-center">
            <p className="text-lg font-bold text-text-primary dark:text-text-primary-dark">{s.value}</p>
            <p className="text-xs text-text-muted">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Skills */}
      <Card>
        <h3 className="font-semibold text-text-primary dark:text-text-primary-dark mb-4">{t('skills', 'Skills')}</h3>
        <div className="space-y-3">
          {user.skills.map((s) => (
            <div key={s.category} className="flex items-center gap-3">
              <span className="text-sm font-medium text-text-primary dark:text-text-primary-dark w-20 capitalize">{s.category}</span>
              <div className="flex-1 h-2 rounded-full bg-surface-2 dark:bg-surface-2-dark overflow-hidden">
                <motion.div className="h-full rounded-full" style={{ backgroundColor: s.color }} initial={{ width: 0 }} animate={{ width: `${s.level}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} />
              </div>
              <span className="text-xs font-medium text-text-muted w-8 text-right">{s.level}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Feature links */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Skill Stream', icon: Video, desc: '3 replays', path: '/stream' },
          { label: 'Skill Legacy', icon: BookOpen, desc: '5 learners', path: '/legacy' },
          { label: 'Skill Passport', icon: QrCode, desc: 'Verified', path: '/passport' },
          { label: 'Eco Impact', icon: Leaf, desc: '23.5 kg CO2', path: '/wallet' },
        ].map((f) => (
          <Card key={f.label} hover padding="sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-light dark:bg-primary/10 flex items-center justify-center">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary dark:text-text-primary-dark">{f.label}</p>
                <p className="text-xs text-text-muted">{f.desc}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </motion.div>
  );
}
