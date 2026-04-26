import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Video, Users, Eye, Coins, Play, Radio } from 'lucide-react';
import { Card } from '../../components/ui/Card';

const liveStreams = [
  { id: 1, title: 'Building a React Dashboard', skillee: 'Alex Dev', category: 'tech', viewers: 42, tips: 15, color: '#3D8EFF' },
  { id: 2, title: 'Watercolor Painting Session', skillee: 'Marie Art', category: 'design', viewers: 28, tips: 8, color: '#FF6B9D' },
];

const replayStreams = [
  { id: 3, title: 'Guitar Solo Masterclass', skillee: 'Carlos M.', viewers: 156, duration: '45 min', color: '#9B59B6' },
  { id: 4, title: 'Cake Decorating Tips', skillee: 'Emma Chef', viewers: 89, duration: '32 min', color: '#E67E22' },
];

export default function SkillStreamPage() {
  const { t } = useTranslation('skillStream');

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{t('title', 'Skill Stream')}</h1>
          <p className="text-text-secondary dark:text-text-secondary-dark mt-1">Watch skills in action, live</p>
        </div>
        <motion.button whileTap={{ scale: 0.97 }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-danger text-white font-semibold text-sm">
          <Radio className="w-4 h-4" />Go Live
        </motion.button>
      </div>

      {/* Live now */}
      <div>
        <h2 className="text-sm font-semibold text-text-secondary dark:text-text-secondary-dark mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-danger animate-pulse" />LIVE NOW
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {liveStreams.map((s) => (
            <Card key={s.id} hover>
              <div className="aspect-video rounded-xl mb-3 flex items-center justify-center" style={{ backgroundColor: `${s.color}15` }}>
                <Video className="w-10 h-10" style={{ color: s.color }} />
              </div>
              <h3 className="font-semibold text-text-primary dark:text-text-primary-dark">{s.title}</h3>
              <p className="text-sm text-text-muted mt-1">{s.skillee}</p>
              <div className="flex items-center gap-4 mt-3">
                <span className="flex items-center gap-1 text-xs text-danger font-medium"><Eye className="w-3 h-3" />{s.viewers} watching</span>
                <span className="flex items-center gap-1 text-xs text-text-muted"><Coins className="w-3 h-3" />{s.tips} tips</span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Replays */}
      <div>
        <h2 className="text-sm font-semibold text-text-secondary dark:text-text-secondary-dark mb-3">REPLAYS</h2>
        <div className="space-y-3">
          {replayStreams.map((s) => (
            <Card key={s.id} hover className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${s.color}15` }}>
                <Play className="w-6 h-6" style={{ color: s.color }} />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-text-primary dark:text-text-primary-dark">{s.title}</p>
                <p className="text-sm text-text-muted">{s.skillee} · {s.duration}</p>
              </div>
              <span className="text-xs text-text-muted flex items-center gap-1"><Eye className="w-3 h-3" />{s.viewers}</span>
            </Card>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
