import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Trophy, Clock, Users, Image, ThumbsUp, ChevronRight } from 'lucide-react';
import { Card } from '../../components/ui/Card';

const challenges = [
  { id: 1, title: 'Best Home Renovation', category: 'home', deadline: '2 days left', submissions: 18, prize: '500 Skill Coins + Featured Badge', status: 'active' },
  { id: 2, title: 'Creative Coding Art', category: 'tech', deadline: '5 days left', submissions: 24, prize: '300 Skill Coins', status: 'active' },
  { id: 3, title: 'Upcycle Challenge', category: 'design', deadline: 'Voting phase', submissions: 32, prize: '400 Skill Coins + Eco Badge', status: 'voting' },
];

export default function SkillArenaPage() {
  const { t } = useTranslation('common');

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{t('arena', 'Skill Arena')}</h1>
        <p className="text-text-secondary dark:text-text-secondary-dark mt-1">Weekly community challenges</p>
      </div>

      <div className="space-y-4">
        {challenges.map((ch) => (
          <motion.div key={ch.id} whileHover={{ scale: 1.01 }}>
            <Card hover>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Trophy className="w-6 h-6 text-accent-hover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-text-primary dark:text-text-primary-dark">{ch.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ch.status === 'voting' ? 'bg-info-light text-info' : 'bg-success-light text-success'}`}>
                      {ch.status === 'voting' ? 'Voting' : 'Active'}
                    </span>
                  </div>
                  <p className="text-sm text-text-muted">{ch.prize}</p>
                  <div className="flex items-center gap-4 mt-3">
                    <span className="flex items-center gap-1 text-xs text-text-muted"><Clock className="w-3 h-3" />{ch.deadline}</span>
                    <span className="flex items-center gap-1 text-xs text-text-muted"><Image className="w-3 h-3" />{ch.submissions} submissions</span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-text-muted flex-shrink-0 mt-2" />
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
