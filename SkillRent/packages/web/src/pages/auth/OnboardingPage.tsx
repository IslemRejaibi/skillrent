import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { User, Briefcase, MapPin, Sparkles, ArrowRight, ArrowLeft, Check } from 'lucide-react';

const SKILL_CATEGORIES = [
  { id: 'tech', color: '#3D8EFF' }, { id: 'design', color: '#FF6B9D' },
  { id: 'education', color: '#00C896' }, { id: 'home', color: '#FF8C42' },
  { id: 'health', color: '#FF4757' }, { id: 'music', color: '#9B59B6' },
  { id: 'culinary', color: '#E67E22' }, { id: 'sport', color: '#27AE60' },
  { id: 'legal', color: '#2C3E50' }, { id: 'other', color: '#7F8C8D' },
];

const ROLES = [
  { id: 'skillee', icon: Briefcase, description: 'I have skills to offer' },
  { id: 'seeker', icon: User, description: 'I need skills' },
  { id: 'both', icon: Sparkles, description: 'Both — I offer and seek' },
];

export default function OnboardingPage() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [role, setRole] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [radius, setRadius] = useState(10);
  const [digitalOnly, setDigitalOnly] = useState(false);

  const totalSteps = 4;
  const canProceed = step === 0 ? !!role : step === 1 ? selectedSkills.length >= 3 : true;

  const toggleSkill = (id: string) => {
    setSelectedSkills((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);
  };

  const handleComplete = () => {
    navigate('/dashboard');
  };

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -300 : 300, opacity: 0 }),
  };

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark flex flex-col">
      {/* Progress bar */}
      <div className="px-6 pt-6">
        <div className="flex gap-2">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div key={i} className="flex-1 h-1.5 rounded-full overflow-hidden bg-surface-2 dark:bg-surface-2-dark">
              <motion.div className="h-full bg-primary rounded-full" initial={{ width: 0 }}
                animate={{ width: i <= step ? '100%' : '0%' }} transition={{ duration: 0.4, ease: 'easeOut' }} />
            </div>
          ))}
        </div>
        <p className="text-xs text-text-muted dark:text-text-muted-dark mt-2 text-center">
          {t('onboarding.step', 'Step')} {step + 1} / {totalSteps}
        </p>
      </div>

      {/* Step content */}
      <div className="flex-1 flex items-center justify-center px-6 py-8">
        <AnimatePresence mode="wait" custom={1}>
          {step === 0 && (
            <motion.div key="step0" variants={slideVariants} custom={1} initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.3 }} className="w-full max-w-lg">
              <h2 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark text-center mb-2">
                {t('onboarding.roleTitle', 'How will you use Skill Rent?')}
              </h2>
              <p className="text-text-secondary dark:text-text-secondary-dark text-center mb-8">{t('onboarding.roleSubtitle', 'You can change this later')}</p>
              <div className="grid gap-4">
                {ROLES.map((r) => (
                  <motion.button key={r.id} whileTap={{ scale: 0.97 }}
                    onClick={() => setRole(r.id)}
                    className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all ${role === r.id ? 'border-primary bg-primary-light dark:bg-primary/10 shadow-md' : 'border-border dark:border-border-dark bg-surface dark:bg-surface-dark hover:border-primary/50'}`}>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${role === r.id ? 'bg-primary text-white' : 'bg-surface-2 dark:bg-surface-2-dark text-text-secondary'}`}>
                      <r.icon className="w-6 h-6" />
                    </div>
                    <div className="text-left flex-1">
                      <p className="font-semibold text-text-primary dark:text-text-primary-dark capitalize">{r.id}</p>
                      <p className="text-sm text-text-secondary dark:text-text-secondary-dark">{r.description}</p>
                    </div>
                    {role === r.id && <Check className="w-5 h-5 text-primary" />}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="step1" variants={slideVariants} custom={1} initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.3 }} className="w-full max-w-lg">
              <h2 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark text-center mb-2">
                {t('onboarding.skillsTitle', 'Select your skills')}
              </h2>
              <p className="text-text-secondary dark:text-text-secondary-dark text-center mb-8">{t('onboarding.skillsSubtitle', 'Choose at least 3 categories')}</p>
              <div className="flex flex-wrap gap-3 justify-center">
                {SKILL_CATEGORIES.map((cat) => {
                  const selected = selectedSkills.includes(cat.id);
                  return (
                    <motion.button key={cat.id} whileTap={{ scale: 0.95 }} onClick={() => toggleSkill(cat.id)}
                      className={`px-5 py-3 rounded-2xl border-2 font-medium text-sm transition-all ${selected ? 'text-white shadow-md' : 'border-border dark:border-border-dark text-text-secondary dark:text-text-secondary-dark bg-surface dark:bg-surface-dark hover:border-primary/50'}`}
                      style={selected ? { backgroundColor: cat.color, borderColor: cat.color } : {}}>
                      {cat.id.charAt(0).toUpperCase() + cat.id.slice(1)}
                      {selected && <Check className="inline w-4 h-4 ml-1.5" />}
                    </motion.button>
                  );
                })}
              </div>
              <p className="text-center mt-4 text-sm text-text-muted">{selectedSkills.length} / 3+ {t('onboarding.selected', 'selected')}</p>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" variants={slideVariants} custom={1} initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.3 }} className="w-full max-w-lg">
              <h2 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark text-center mb-2">
                {t('onboarding.radiusTitle', 'Set your range')}
              </h2>
              <p className="text-text-secondary dark:text-text-secondary-dark text-center mb-8">{t('onboarding.radiusSubtitle', 'How far can you operate?')}</p>
              <div className="bg-surface dark:bg-surface-dark rounded-2xl p-8 border border-border dark:border-border-dark">
                <div className="text-center mb-6">
                  <span className="text-5xl font-bold text-primary">{radius}</span>
                  <span className="text-xl text-text-secondary dark:text-text-secondary-dark ml-2">km</span>
                </div>
                <input type="range" min={1} max={50} value={radius} onChange={(e) => setRadius(Number(e.target.value))}
                  className="w-full accent-primary h-2 rounded-full" />
                <div className="flex justify-between mt-2 text-xs text-text-muted"><span>1 km</span><span>50 km</span></div>
                <label className="flex items-center gap-3 mt-6 p-4 rounded-xl bg-surface-2 dark:bg-surface-2-dark cursor-pointer">
                  <input type="checkbox" checked={digitalOnly} onChange={(e) => setDigitalOnly(e.target.checked)}
                    className="w-5 h-5 rounded accent-primary" />
                  <div>
                    <p className="font-medium text-text-primary dark:text-text-primary-dark">{t('onboarding.digitalMode', 'Digital Mode')}</p>
                    <p className="text-xs text-text-secondary dark:text-text-secondary-dark">{t('onboarding.digitalDesc', 'Remote missions only')}</p>
                  </div>
                </label>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" variants={slideVariants} custom={1} initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.3 }} className="w-full max-w-lg text-center">
              <h2 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark mb-2">
                {t('onboarding.dnaTitle', 'Your Skill DNA')}
              </h2>
              <p className="text-text-secondary dark:text-text-secondary-dark mb-8">{t('onboarding.dnaSubtitle', 'Your unique competency fingerprint')}</p>
              {/* Simplified DNA visualization */}
              <div className="w-64 h-64 mx-auto relative">
                <svg viewBox="0 0 200 200" className="w-full h-full">
                  {selectedSkills.map((skill, i) => {
                    const cat = SKILL_CATEGORIES.find((c) => c.id === skill);
                    const angle = (i / selectedSkills.length) * Math.PI * 2 - Math.PI / 2;
                    const r = 60 + Math.random() * 20;
                    const x = 100 + Math.cos(angle) * r;
                    const y = 100 + Math.sin(angle) * r;
                    return (
                      <motion.circle key={skill} cx={x} cy={y} r={12} fill={cat?.color || '#6C3BFF'} opacity={0.8}
                        initial={{ r: 0 }} animate={{ r: 12 }} transition={{ delay: i * 0.2, duration: 0.5, type: 'spring' }} />
                    );
                  })}
                  <circle cx={100} cy={100} r={8} fill="#6C3BFF" />
                  {selectedSkills.map((skill, i) => {
                    const angle = (i / selectedSkills.length) * Math.PI * 2 - Math.PI / 2;
                    const r = 60 + Math.random() * 20;
                    const x = 100 + Math.cos(angle) * r;
                    const y = 100 + Math.sin(angle) * r;
                    return <line key={`l-${skill}`} x1={100} y1={100} x2={x} y2={y} stroke="#6C3BFF" strokeWidth={1} opacity={0.3} />;
                  })}
                </svg>
              </div>
              <p className="text-sm text-text-muted dark:text-text-muted-dark mt-4">{t('onboarding.dnaNote', 'Your DNA evolves with every completed mission')}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="px-6 pb-8 flex items-center gap-4">
        {step > 0 && (
          <motion.button whileTap={{ scale: 0.97 }} onClick={() => setStep(step - 1)}
            className="flex items-center gap-2 px-6 py-3 rounded-xl border border-border dark:border-border-dark text-text-secondary hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors">
            <ArrowLeft className="w-4 h-4" />{t('onboarding.back', 'Back')}
          </motion.button>
        )}
        <motion.button whileTap={{ scale: 0.97 }} disabled={!canProceed}
          onClick={() => step < totalSteps - 1 ? setStep(step + 1) : handleComplete()}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold transition-colors disabled:opacity-40">
          {step < totalSteps - 1 ? (
            <>{t('onboarding.continue', 'Continue')}<ArrowRight className="w-5 h-5" /></>
          ) : (
            <>{t('onboarding.finish', 'Start exploring')}<Sparkles className="w-5 h-5" /></>
          )}
        </motion.button>
      </div>
    </div>
  );
}
