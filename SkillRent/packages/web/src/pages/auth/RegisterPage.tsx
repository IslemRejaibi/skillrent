import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../../stores/auth.store';

export default function RegisterPage() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const { register, isLoading } = useAuthStore();
  const [form, setForm] = useState({ displayName: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.displayName.trim()) e.displayName = t('errors.nameRequired', 'Name is required');
    if (!form.email.includes('@')) e.email = t('errors.invalidEmail', 'Invalid email');
    if (form.password.length < 8) e.password = t('errors.passwordMin', 'Password must be 8+ characters');
    else if (!/[A-Z]/.test(form.password)) e.password = t('errors.passwordUpper', 'Password must contain an uppercase letter');
    else if (!/[0-9]/.test(form.password)) e.password = t('errors.passwordNumber', 'Password must contain a number');
    if (form.password !== form.confirmPassword) e.confirmPassword = t('errors.passwordMismatch', 'Passwords do not match');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await register(form.email, form.password, form.displayName);
      navigate('/onboarding');
    } catch (err: any) {
      setErrors({ email: err.message || t('errors.registerFailed', 'Registration failed') });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}
      className="w-full max-w-md mx-auto"
    >
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-text-primary dark:text-text-primary-dark tracking-tight">
          {t('register.title', 'Create your account')}
        </h1>
        <p className="mt-2 text-text-secondary dark:text-text-secondary-dark">
          {t('register.subtitle', 'Join the skill economy')}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <div>
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${errors.displayName ? 'border-danger' : 'border-border dark:border-border-dark'} bg-surface dark:bg-surface-dark focus-within:ring-2 focus-within:ring-primary/20 transition-all`}>
            <User className="w-5 h-5 text-text-muted" />
            <input
              type="text" value={form.displayName} placeholder={t('register.namePlaceholder', 'Full name')}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              className="flex-1 bg-transparent outline-none text-text-primary dark:text-text-primary-dark placeholder:text-text-muted"
            />
          </div>
          {errors.displayName && <p className="mt-1 text-xs text-danger">{errors.displayName}</p>}
        </div>

        {/* Email */}
        <div>
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${errors.email ? 'border-danger' : 'border-border dark:border-border-dark'} bg-surface dark:bg-surface-dark focus-within:ring-2 focus-within:ring-primary/20 transition-all`}>
            <Mail className="w-5 h-5 text-text-muted" />
            <input
              type="email" value={form.email} placeholder={t('register.emailPlaceholder', 'Email address')}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="flex-1 bg-transparent outline-none text-text-primary dark:text-text-primary-dark placeholder:text-text-muted"
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-danger">{errors.email}</p>}
        </div>

        {/* Password */}
        <div>
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${errors.password ? 'border-danger' : 'border-border dark:border-border-dark'} bg-surface dark:bg-surface-dark focus-within:ring-2 focus-within:ring-primary/20 transition-all`}>
            <Lock className="w-5 h-5 text-text-muted" />
            <input
              type={showPassword ? 'text' : 'password'} value={form.password}
              placeholder={t('register.passwordPlaceholder', 'Password (8+ chars, 1 uppercase, 1 number)')}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="flex-1 bg-transparent outline-none text-text-primary dark:text-text-primary-dark placeholder:text-text-muted"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-text-muted hover:text-text-secondary transition-colors">
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-danger">{errors.password}</p>}
        </div>

        {/* Confirm Password */}
        <div>
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${errors.confirmPassword ? 'border-danger' : 'border-border dark:border-border-dark'} bg-surface dark:bg-surface-dark focus-within:ring-2 focus-within:ring-primary/20 transition-all`}>
            <Lock className="w-5 h-5 text-text-muted" />
            <input
              type="password" value={form.confirmPassword}
              placeholder={t('register.confirmPlaceholder', 'Confirm password')}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              className="flex-1 bg-transparent outline-none text-text-primary dark:text-text-primary-dark placeholder:text-text-muted"
            />
          </div>
          {errors.confirmPassword && <p className="mt-1 text-xs text-danger">{errors.confirmPassword}</p>}
        </div>

        <motion.button
          type="submit" disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold transition-colors disabled:opacity-50"
          whileTap={{ scale: 0.97 }}
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>{t('register.submit', 'Create Account')}<ArrowRight className="w-5 h-5" /></>
          )}
        </motion.button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-text-secondary dark:text-text-secondary-dark">
          {t('register.hasAccount', 'Already have an account?')}{' '}
          <Link to="/login" className="text-primary font-semibold hover:underline">
            {t('register.loginLink', 'Sign in')}
          </Link>
        </p>
      </div>
    </motion.div>
  );
}
