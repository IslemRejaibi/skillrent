import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { TrendingUp, Zap, Star, Clock, DollarSign, Award, ArrowUpRight, Flame, Target, Users } from 'lucide-react';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { Card } from '../../components/ui/Card';
import { EcoScoreBadge } from '../../components/ui/EcoScoreBadge';

const stats = [
  { label: 'Missions', value: '24', icon: Target, change: '+3 this week', color: '#6C3BFF' },
  { label: 'Earnings', value: '€1,240', icon: DollarSign, change: '+€180', color: '#00C896' },
  { label: 'Trust Score', value: '87', icon: Star, change: '+2', color: '#FFD600' },
  { label: 'Response Time', value: '4min', icon: Clock, change: '-1min', color: '#3D8EFF' },
];

const recentMissions = [
  { id: 1, title: 'Fix kitchen sink', category: 'home', amount: 45, status: 'completed', date: '2h ago' },
  { id: 2, title: 'React tutoring', category: 'tech', amount: 60, status: 'inProgress', date: '5h ago' },
  { id: 3, title: 'Guitar lessons', category: 'music', amount: 35, status: 'completed', date: '1d ago' },
];

const statusColors: Record<string, string> = {
  completed: 'bg-success-light text-success dark:bg-success/20',
  inProgress: 'bg-info-light text-info dark:bg-info/20',
  open: 'bg-warning-light text-warning dark:bg-warning/20',
};

export default function DashboardPage() {
  const { t } = useTranslation('dashboard');
  const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{t('title', 'Dashboard')}</h1>
          <p className="text-text-secondary dark:text-text-secondary-dark mt-1">{t('subtitle', 'Welcome back')}</p>
        </div>
        <EcoScoreBadge co2SavedKg={23.5} size="md" />
      </div>

      {/* Stats grid */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} hover className="relative overflow-hidden">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${s.color}15` }}>
                <s.icon className="w-5 h-5" style={{ color: s.color }} />
              </div>
              <span className="inline-flex items-center text-xs font-medium text-success">
                <ArrowUpRight className="w-3 h-3 mr-0.5" />{s.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{s.value}</p>
            <p className="text-xs text-text-muted dark:text-text-muted-dark mt-1">{s.label}</p>
          </Card>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly goal */}
        <motion.div variants={item}>
          <Card className="flex flex-col items-center text-center">
            <h3 className="text-sm font-semibold text-text-secondary dark:text-text-secondary-dark mb-4">{t('monthlyGoal', 'Monthly Goal')}</h3>
            <ProgressRing value={72} size={120} strokeWidth={8} label="€1,800" />
            <p className="mt-4 text-sm text-text-muted dark:text-text-muted-dark">€1,296 / €1,800</p>
          </Card>
        </motion.div>

        {/* League status */}
        <motion.div variants={item}>
          <Card>
            <h3 className="text-sm font-semibold text-text-secondary dark:text-text-secondary-dark mb-4">{t('league', 'Skill League')}</h3>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-bold text-text-primary dark:text-text-primary-dark">Gold</p>
                <p className="text-xs text-text-muted">22 / 31 for Diamond</p>
              </div>
            </div>
            <div className="mt-4 h-2 rounded-full bg-surface-2 dark:bg-surface-2-dark overflow-hidden">
              <motion.div className="h-full bg-gradient-to-r from-yellow-400 to-amber-600 rounded-full" initial={{ width: 0 }} animate={{ width: '71%' }} transition={{ duration: 1, ease: 'easeOut' }} />
            </div>
            {/* Streak */}
            <div className="flex items-center gap-2 mt-4 p-3 rounded-xl bg-surface-2 dark:bg-surface-2-dark">
              <Flame className="w-5 h-5 text-warning" />
              <span className="text-sm font-medium text-text-primary dark:text-text-primary-dark">12-day streak</span>
              <span className="text-xs text-text-muted ml-auto">x1.5 coins</span>
            </div>
          </Card>
        </motion.div>

        {/* Quick actions */}
        <motion.div variants={item}>
          <Card>
            <h3 className="text-sm font-semibold text-text-secondary dark:text-text-secondary-dark mb-4">{t('quickActions', 'Quick Actions')}</h3>
            <div className="space-y-2">
              {[
                { label: 'Post a mission', icon: Zap, path: '/missions/new' },
                { label: 'Start a stream', icon: TrendingUp, path: '/stream' },
                { label: 'View Squads', icon: Users, path: '/missions?squad=true' },
              ].map((a) => (
                <button key={a.label} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors text-left">
                  <div className="w-9 h-9 rounded-lg bg-primary-light dark:bg-primary/10 flex items-center justify-center">
                    <a.icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-text-primary dark:text-text-primary-dark">{a.label}</span>
                  <ArrowUpRight className="w-4 h-4 text-text-muted ml-auto" />
                </button>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Recent missions */}
      <motion.div variants={item}>
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-text-primary dark:text-text-primary-dark">{t('recentMissions', 'Recent Missions')}</h3>
            <button className="text-sm text-primary font-medium hover:underline">View all</button>
          </div>
          <div className="space-y-3">
            {recentMissions.map((m) => (
              <div key={m.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary dark:text-text-primary-dark truncate">{m.title}</p>
                  <p className="text-xs text-text-muted">{m.date}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[m.status]}`}>
                  {m.status === 'completed' ? 'Done' : 'In Progress'}
                </span>
                <span className="text-sm font-semibold text-text-primary dark:text-text-primary-dark">€{m.amount}</span>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
