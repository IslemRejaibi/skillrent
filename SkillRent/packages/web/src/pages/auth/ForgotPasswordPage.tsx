import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Mail, ArrowLeft, Send, CheckCircle } from 'lucide-react';
import api from '../../services/api';

export default function ForgotPasswordPage() {
  const { t } = useTranslation('auth');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) { setError(t('errors.invalidEmail', 'Invalid email')); return; }
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err: any) {
      setError(err.response?.data?.error || t('errors.generic', 'Something went wrong'));
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md mx-auto text-center">
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-success-light dark:bg-success/20 flex items-center justify-center">
          <CheckCircle className="w-8 h-8 text-success" />
        </div>
        <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{t('forgot.sentTitle', 'Check your email')}</h1>
        <p className="mt-3 text-text-secondary dark:text-text-secondary-dark">{t('forgot.sentMessage', 'We sent a password reset link to')} <strong>{email}</strong></p>
        <Link to="/login" className="inline-flex items-center gap-2 mt-6 text-primary font-semibold hover:underline">
          <ArrowLeft className="w-4 h-4" />{t('forgot.backToLogin', 'Back to login')}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="w-full max-w-md mx-auto">
      <Link to="/login" className="inline-flex items-center gap-2 text-sm text-text-secondary dark:text-text-secondary-dark hover:text-primary mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" />{t('forgot.back', 'Back')}
      </Link>
      <h1 className="text-3xl font-bold text-text-primary dark:text-text-primary-dark tracking-tight">{t('forgot.title', 'Reset password')}</h1>
      <p className="mt-2 text-text-secondary dark:text-text-secondary-dark">{t('forgot.subtitle', 'Enter your email to receive a reset link')}</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${error ? 'border-danger' : 'border-border dark:border-border-dark'} bg-surface dark:bg-surface-dark focus-within:ring-2 focus-within:ring-primary/20 transition-all`}>
            <Mail className="w-5 h-5 text-text-muted" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('forgot.emailPlaceholder', 'Email address')}
              className="flex-1 bg-transparent outline-none text-text-primary dark:text-text-primary-dark placeholder:text-text-muted" />
          </div>
          {error && <p className="mt-1 text-xs text-danger">{error}</p>}
        </div>
        <motion.button type="submit" disabled={loading} whileTap={{ scale: 0.97 }}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold transition-colors disabled:opacity-50">
          {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Send className="w-5 h-5" />{t('forgot.submit', 'Send reset link')}</>}
        </motion.button>
      </form>
    </motion.div>
  );
}
