import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Mic, Camera, Send, DollarSign, Users, Sparkles, AlertCircle } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { useCreateMission } from '../../hooks/useMissions';

const CATEGORIES = [
  { id: 'tech', color: '#3D8EFF' }, { id: 'design', color: '#FF6B9D' },
  { id: 'education', color: '#00C896' }, { id: 'home', color: '#FF8C42' },
  { id: 'health', color: '#FF4757' }, { id: 'music', color: '#9B59B6' },
  { id: 'culinary', color: '#E67E22' }, { id: 'sport', color: '#27AE60' },
  { id: 'legal', color: '#2C3E50' }, { id: 'other', color: '#7F8C8D' },
];

export default function CreateMissionPage() {
  const { t } = useTranslation('missions');
  const navigate = useNavigate();
  const { mutateAsync: createMission, isPending } = useCreateMission();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    budget: '',
    budgetType: 'fixed' as 'fixed' | 'hourly',
    urgency: 'today',
    isSquad: false,
    address: '',
    isRemote: false,
  });
  const [aiParsing, setAiParsing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = t('create.errors.titleRequired', 'Title is required');
    if (!form.description.trim()) e.description = t('create.errors.descRequired', 'Description is required');
    if (!form.category) e.category = t('create.errors.categoryRequired', 'Select a category');
    if (!form.budget || isNaN(Number(form.budget)) || Number(form.budget) <= 0)
      e.budget = t('create.errors.budgetRequired', 'Enter a valid budget');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAIParse = () => {
    if (!form.description) return;
    setAiParsing(true);
    setTimeout(() => {
      setForm((prev) => ({ ...prev, category: prev.category || 'tech', budget: prev.budget || '50', urgency: 'today' }));
      setAiParsing(false);
    }, 1500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitError('');

    try {
      await createMission({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        urgency: form.urgency,
        budget: {
          amount: Number(form.budget),
          type: form.budgetType,
          currency: 'USD',
        },
        missionType: form.isSquad ? 'squad' : 'standard',
        location: {
          address: form.address.trim() || undefined,
          coordinates: { type: 'Point', coordinates: [0, 0] },
          isRemote: form.isRemote,
        },
      });
      navigate('/missions');
    } catch (err: any) {
      setSubmitError(err?.response?.data?.message || err.message || 'Failed to post mission');
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{t('create.title', 'Post a Mission')}</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Description with AI parse */}
        <Card>
          <label className="text-sm font-medium text-text-primary dark:text-text-primary-dark">
            {t('create.describe', 'Describe what you need')}
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder={t('create.describePlaceholder', 'e.g. "I need someone to fix my kitchen sink, available this afternoon..."')}
            rows={4}
            className={`mt-2 w-full bg-surface-2 dark:bg-surface-2-dark rounded-xl p-4 outline-none resize-none text-text-primary dark:text-text-primary-dark placeholder:text-text-muted border transition-colors ${errors.description ? 'border-danger' : 'border-transparent focus:border-primary/30'}`}
          />
          {errors.description && <p className="mt-1 text-xs text-danger">{errors.description}</p>}
          <div className="flex items-center gap-2 mt-3">
            <motion.button type="button" whileTap={{ scale: 0.95 }} onClick={handleAIParse}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary-light dark:bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors">
              {aiParsing ? <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {t('create.aiParse', 'AI Auto-fill')}
            </motion.button>
            <button type="button" className="p-2 rounded-xl hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors">
              <Mic className="w-5 h-5 text-text-muted" />
            </button>
            <button type="button" className="p-2 rounded-xl hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors">
              <Camera className="w-5 h-5 text-text-muted" />
            </button>
          </div>
        </Card>

        {/* Title */}
        <div>
          <label className="text-sm font-medium text-text-primary dark:text-text-primary-dark">{t('create.titleLabel', 'Mission title')}</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder={t('create.titlePlaceholder', 'Short descriptive title')}
            className={`mt-2 w-full px-4 py-3 rounded-xl border bg-surface dark:bg-surface-dark outline-none text-text-primary dark:text-text-primary-dark placeholder:text-text-muted focus:ring-2 focus:ring-primary/20 transition-all ${errors.title ? 'border-danger' : 'border-border dark:border-border-dark'}`}
          />
          {errors.title && <p className="mt-1 text-xs text-danger">{errors.title}</p>}
        </div>

        {/* Category */}
        <div>
          <label className="text-sm font-medium text-text-primary dark:text-text-primary-dark mb-2 block">{t('create.category', 'Category')}</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setForm({ ...form, category: cat.id })}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${form.category === cat.id ? 'text-white shadow-md' : 'bg-surface-2 dark:bg-surface-2-dark text-text-secondary hover:bg-surface-3'}`}
                style={form.category === cat.id ? { backgroundColor: cat.color } : {}}
              >
                {cat.id.charAt(0).toUpperCase() + cat.id.slice(1)}
              </button>
            ))}
          </div>
          {errors.category && <p className="mt-1 text-xs text-danger">{errors.category}</p>}
        </div>

        {/* Budget + Urgency */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-text-primary dark:text-text-primary-dark">{t('create.budget', 'Budget')}</label>
            <div className="mt-2 space-y-2">
              <div className={`flex items-center gap-2 px-4 py-3 rounded-xl border bg-surface dark:bg-surface-dark flex-1 focus-within:ring-2 focus-within:ring-primary/20 ${errors.budget ? 'border-danger' : 'border-border dark:border-border-dark'}`}>
                <DollarSign className="w-4 h-4 text-text-muted" />
                <input
                  type="number"
                  min="1"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                  placeholder="0"
                  className="flex-1 bg-transparent outline-none text-text-primary dark:text-text-primary-dark"
                />
              </div>
              <select
                value={form.budgetType}
                onChange={(e) => setForm({ ...form, budgetType: e.target.value as 'fixed' | 'hourly' })}
                className="w-full px-3 py-2 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark outline-none text-sm text-text-primary dark:text-text-primary-dark"
              >
                <option value="fixed">Fixed price</option>
                <option value="hourly">Hourly rate</option>
              </select>
            </div>
            {errors.budget && <p className="mt-1 text-xs text-danger">{errors.budget}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-text-primary dark:text-text-primary-dark">{t('create.urgency', 'Urgency')}</label>
            <select
              value={form.urgency}
              onChange={(e) => setForm({ ...form, urgency: e.target.value })}
              className="mt-2 w-full px-4 py-3 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark outline-none text-text-primary dark:text-text-primary-dark focus:ring-2 focus:ring-primary/20"
            >
              <option value="urgent">Urgent (1h)</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="planned">Planned</option>
            </select>
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="text-sm font-medium text-text-primary dark:text-text-primary-dark">{t('create.address', 'Location (optional)')}</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder={t('create.addressPlaceholder', 'Street address or area')}
            className="mt-2 w-full px-4 py-3 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark outline-none text-text-primary dark:text-text-primary-dark placeholder:text-text-muted focus:ring-2 focus:ring-primary/20 transition-all"
          />
          <label className="flex items-center gap-2 mt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isRemote}
              onChange={(e) => setForm({ ...form, isRemote: e.target.checked })}
              className="w-4 h-4 rounded accent-primary"
            />
            <span className="text-sm text-text-secondary dark:text-text-secondary-dark">{t('create.remote', 'Remote / Online')}</span>
          </label>
        </div>

        {/* Squad toggle */}
        <label className="flex items-center gap-3 p-4 rounded-xl bg-surface-2 dark:bg-surface-2-dark cursor-pointer">
          <input
            type="checkbox"
            checked={form.isSquad}
            onChange={(e) => setForm({ ...form, isSquad: e.target.checked })}
            className="w-5 h-5 rounded accent-primary"
          />
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-info" />
            <div>
              <p className="font-medium text-text-primary dark:text-text-primary-dark">{t('create.squad', 'Squad Mission')}</p>
              <p className="text-xs text-text-secondary dark:text-text-secondary-dark">{t('create.squadDesc', 'Requires multiple Skillees')}</p>
            </div>
          </div>
        </label>

        {/* Global error */}
        {submitError && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-danger/10 text-danger text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {submitError}
          </div>
        )}

        {/* Submit */}
        <motion.button
          type="submit"
          disabled={isPending}
          whileTap={{ scale: isPending ? 1 : 0.97 }}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-accent hover:bg-accent-hover text-text-primary font-bold text-lg transition-colors shadow-lg disabled:opacity-50"
        >
          {isPending ? (
            <div className="w-5 h-5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
          ) : (
            <><Send className="w-5 h-5" />{t('create.submit', 'Post Mission')}</>
          )}
        </motion.button>
      </form>
    </motion.div>
  );
}
