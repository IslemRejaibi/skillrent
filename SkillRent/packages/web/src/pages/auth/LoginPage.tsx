import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuthStore } from '../../stores/auth.store';
import api from '../../services/api';

export default function LoginPage() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const { setUser, setTokens } = useAuthStore();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!form.email) errs.email = t('errors.emailRequired');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = t('errors.emailInvalid');
    if (!form.password) errs.password = t('errors.passwordRequired');
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    setServerError('');
    try {
      const { data } = await api.post('/auth/login', form);
      console.log('Login response:', data);
      if (data.success && data.data) {
        setTokens(data.data.accessToken);
        setUser(data.data.user);
        navigate('/dashboard');
      } else {
        setServerError(data.error || t('errors.loginFailed'));
      }
    } catch (err: unknown) {
      console.error('Login error:', err);
      const axErr = err as { response?: { data?: { error?: string; success?: boolean } }; message?: string };
      const errorData = axErr.response?.data;
      if (errorData?.error) {
        setServerError(errorData.error);
      } else if (errorData?.success === false) {
        setServerError(errorData.error || t('errors.loginFailed'));
      } else {
        setServerError(axErr.message || t('errors.loginFailed'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">{t('login.title')}</h1>
        <p className="text-text-muted text-sm mt-1">{t('login.subtitle')}</p>
      </div>

      {serverError && (
        <div role="alert" className="p-3 rounded-md bg-danger-light text-danger text-sm">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label={t('fields.email')}
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
          error={errors.email}
          leftIcon={<Mail size={16} />}
          autoComplete="email"
          required
        />
        <Input
          label={t('fields.password')}
          type={showPass ? 'text' : 'password'}
          placeholder={t('fields.passwordPlaceholder')}
          value={form.password}
          onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
          error={errors.password}
          leftIcon={<Lock size={16} />}
          rightElement={
            <button type="button" onClick={() => setShowPass((v) => !v)} className="text-text-muted hover:text-text-secondary transition-colors" aria-label={showPass ? t('hidePassword') : t('showPassword')}>
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
          autoComplete="current-password"
          required
        />

        <div className="flex items-center justify-between">
          <span />
          <Link to="/forgot-password" className="text-sm text-primary hover:underline">
            {t('login.forgotPassword')}
          </Link>
        </div>

        <Button type="submit" fullWidth isLoading={isLoading} size="lg">
          {t('login.submit')}
        </Button>
      </form>

      <p className="text-center text-sm text-text-muted">
        {t('login.noAccount')}{' '}
        <Link to="/register" className="text-primary font-medium hover:underline">
          {t('login.register')}
        </Link>
      </p>
    </div>
  );
}
