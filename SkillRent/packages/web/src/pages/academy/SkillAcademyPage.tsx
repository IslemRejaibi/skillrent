import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Award, BookOpen, Clock, CheckCircle, ChevronRight } from 'lucide-react';
import { Card } from '../../components/ui/Card';

const certifications = [
  { id: 1, title: 'React Advanced', category: 'tech', questions: 10, passRate: 72, color: '#3D8EFF' },
  { id: 2, title: 'Interior Design Basics', category: 'design', questions: 8, passRate: 85, color: '#FF6B9D' },
  { id: 3, title: 'Music Theory Level 1', category: 'music', questions: 10, passRate: 68, color: '#9B59B6' },
  { id: 4, title: 'First Aid Certification', category: 'health', questions: 15, passRate: 90, color: '#FF4757' },
  { id: 5, title: 'Plumbing Essentials', category: 'home', questions: 8, passRate: 75, color: '#FF8C42' },
];

export default function SkillAcademyPage() {
  const { t } = useTranslation('common');

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{t('academy', 'Skill Academy')}</h1>
          <p className="text-text-secondary dark:text-text-secondary-dark mt-1">Earn peer-validated certifications</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-accent/10 text-accent-hover">
          <Award className="w-4 h-4" /><span className="text-sm font-medium">3 earned</span>
        </div>
      </div>

      <div className="space-y-3">
        {certifications.map((cert) => (
          <motion.div key={cert.id} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
            <Card hover className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${cert.color}15` }}>
                <BookOpen className="w-6 h-6" style={{ color: cert.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-text-primary dark:text-text-primary-dark">{cert.title}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-text-muted flex items-center gap-1"><Clock className="w-3 h-3" />{cert.questions} questions</span>
                  <span className="text-xs text-text-muted">{cert.passRate}% pass rate</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-text-muted" />
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
