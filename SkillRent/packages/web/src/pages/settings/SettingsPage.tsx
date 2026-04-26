import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { User, Bell, Globe, Moon, Sun, Shield, Eye, MapPin, LogOut, ChevronRight, Smartphone } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { useUIStore } from '../../stores/ui.store';
import { useAuthStore } from '../../stores/auth.store';
import { setLanguage } from '../../i18n/index';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'ar', label: 'العربية' },
];

export default function SettingsPage() {
  const { t, i18n } = useTranslation('settings');
  const { theme, setTheme } = useUIStore();
  const { logout } = useAuthStore();
  const [ghostMode, setGhostMode] = useState(false);
  const [radius, setRadius] = useState(10);

  const sections = [
    {
      title: t('account', 'Account'),
      items: [
        { icon: User, label: t('editProfile', 'Edit Profile'), action: () => {} },
        { icon: Shield, label: t('security', 'Security & Privacy'), action: () => {} },
        { icon: Smartphone, label: t('devices', 'Connected Devices'), action: () => {} },
      ],
    },
    {
      title: t('notifications', 'Notifications'),
      items: [
        { icon: Bell, label: t('pushNotif', 'Push Notifications'), action: () => {} },
      ],
    },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{t('title', 'Settings')}</h1>

      {/* Theme */}
      <Card>
        <h3 className="font-semibold text-text-primary dark:text-text-primary-dark mb-3">{t('appearance', 'Appearance')}</h3>
        <div className="flex gap-3">
          {[
            { id: 'light' as const, icon: Sun, label: 'Light' },
            { id: 'dark' as const, icon: Moon, label: 'Dark' },
            { id: 'system' as const, icon: Smartphone, label: 'System' },
          ].map((opt) => (
            <button key={opt.id} onClick={() => setTheme(opt.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-medium transition-all ${theme === opt.id ? 'border-primary bg-primary-light dark:bg-primary/10 text-primary' : 'border-border dark:border-border-dark text-text-secondary'}`}>
              <opt.icon className="w-4 h-4" />{opt.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Language */}
      <Card>
        <h3 className="font-semibold text-text-primary dark:text-text-primary-dark mb-3 flex items-center gap-2">
          <Globe className="w-5 h-5" />{t('language', 'Language')}
        </h3>
        <div className="flex gap-3">
          {LANGUAGES.map((lang) => (
            <button key={lang.code} onClick={() => setLanguage(lang.code)}
              className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-all ${i18n.language === lang.code ? 'border-primary bg-primary-light dark:bg-primary/10 text-primary' : 'border-border dark:border-border-dark text-text-secondary'}`}>
              {lang.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Ghost Mode + Radius */}
      <Card>
        <h3 className="font-semibold text-text-primary dark:text-text-primary-dark mb-3 flex items-center gap-2">
          <MapPin className="w-5 h-5" />{t('availability', 'Availability')}
        </h3>
        <label className="flex items-center justify-between p-3 rounded-xl hover:bg-surface-2 dark:hover:bg-surface-2-dark cursor-pointer">
          <div className="flex items-center gap-3">
            <Eye className="w-5 h-5 text-text-muted" />
            <div>
              <p className="text-sm font-medium text-text-primary dark:text-text-primary-dark">{t('ghostMode', 'Ghost Mode')}</p>
              <p className="text-xs text-text-muted">{t('ghostDesc', 'Disappear from map and search')}</p>
            </div>
          </div>
          <input type="checkbox" checked={ghostMode} onChange={(e) => setGhostMode(e.target.checked)} className="w-5 h-5 accent-primary" />
        </label>
        <div className="mt-3 p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-text-primary dark:text-text-primary-dark">{t('operationRadius', 'Operation radius')}</span>
            <span className="text-sm font-bold text-primary">{radius} km</span>
          </div>
          <input type="range" min={1} max={50} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-primary" />
        </div>
      </Card>

      {/* Sections */}
      {sections.map((section) => (
        <Card key={section.title}>
          <h3 className="font-semibold text-text-primary dark:text-text-primary-dark mb-3">{section.title}</h3>
          <div className="space-y-1">
            {section.items.map((item) => (
              <button key={item.label} onClick={item.action}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors text-left">
                <item.icon className="w-5 h-5 text-text-muted" />
                <span className="flex-1 text-sm text-text-primary dark:text-text-primary-dark">{item.label}</span>
                <ChevronRight className="w-4 h-4 text-text-muted" />
              </button>
            ))}
          </div>
        </Card>
      ))}

      {/* Logout */}
      <button onClick={() => logout()}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-danger/30 text-danger hover:bg-danger-light dark:hover:bg-danger/10 transition-colors font-medium">
        <LogOut className="w-5 h-5" />{t('logout', 'Log out')}
      </button>
    </motion.div>
  );
}
