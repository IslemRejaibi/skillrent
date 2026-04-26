import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { BookOpen, Users, DollarSign, Star, ChevronRight, Plus } from 'lucide-react';
import { Card } from '../../components/ui/Card';

const programs = [
  { id: 1, title: 'Full-Stack Web Development', mentor: 'Sarah M.', category: 'tech', duration: '8 weeks', learners: 4, price: 120, rating: 4.9, color: '#3D8EFF' },
  { id: 2, title: 'Traditional Woodworking', mentor: 'Henri C.', category: 'home', duration: '12 weeks', learners: 2, price: 80, rating: 5.0, color: '#FF8C42' },
  { id: 3, title: 'Classical Guitar for Beginners', mentor: 'Carlos M.', category: 'music', duration: '6 weeks', learners: 5, price: 60, rating: 4.8, color: '#9B59B6' },
];

export default function SkillLegacyPage() {
  const { t } = useTranslation('skillLegacy');

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{t('title', 'Skill Legacy')}</h1>
          <p className="text-text-secondary dark:text-text-secondary-dark mt-1">Learn from masters, become one</p>
        </div>
        <motion.button whileTap={{ scale: 0.97 }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors">
          <Plus className="w-4 h-4" />Create Program
        </motion.button>
      </div>

      <div className="space-y-4">
        {programs.map((p) => (
          <motion.div key={p.id} whileHover={{ scale: 1.01 }}>
            <Card hover>
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${p.color}15` }}>
                  <BookOpen className="w-7 h-7" style={{ color: p.color }} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-text-primary dark:text-text-primary-dark">{p.title}</h3>
                  <p className="text-sm text-text-muted mt-0.5">by {p.mentor} · {p.duration}</p>
                  <div className="flex items-center gap-4 mt-3">
                    <span className="flex items-center gap-1 text-xs text-text-muted"><Users className="w-3 h-3" />{p.learners}/5 learners</span>
                    <span className="flex items-center gap-1 text-xs text-text-muted"><Star className="w-3 h-3 text-accent" />{p.rating}</span>
                    <span className="flex items-center gap-1 text-xs font-medium text-primary"><DollarSign className="w-3 h-3" />€{p.price}</span>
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
