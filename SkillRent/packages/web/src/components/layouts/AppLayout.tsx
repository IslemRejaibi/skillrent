import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Briefcase, MessageSquare, Wallet, GraduationCap,
  Trophy, Radio, Users, Clock, Compass, Bell, Settings, Menu, X
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useUIStore } from '../../stores/ui.store';
import { useAuthStore } from '../../stores/auth.store';
import { useNotificationStore } from '../../stores/notification.store';
import { Avatar } from '../ui/Avatar';
import { HelpFlashButton } from '../features/HelpFlashButton';
import { useState } from 'react';
import api from '../../services/api';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, labelKey: 'nav.dashboard' },
  { path: '/missions', icon: Briefcase, labelKey: 'nav.missions' },
  { path: '/messages', icon: MessageSquare, labelKey: 'nav.messages', badge: true },
  { path: '/wallet', icon: Wallet, labelKey: 'nav.wallet' },
  { path: '/academy', icon: GraduationCap, labelKey: 'nav.academy' },
  { path: '/arena', icon: Trophy, labelKey: 'nav.arena' },
  { path: '/stream', icon: Radio, labelKey: 'nav.stream' },
  { path: '/legacy', icon: Users, labelKey: 'nav.legacy' },
  { path: '/passport', icon: Compass, labelKey: 'nav.passport' },
  { path: '/settings', icon: Settings, labelKey: 'nav.settings' },
];

export const AppLayout = () => {
  const { t } = useTranslation('common');
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const { user } = useAuthStore();
  const { unreadCount } = useNotificationStore();
  const location = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);

  const handleFlashActivate = async () => {
    try {
      await api.post('/missions/flash', {
        title: t('helpFlash.defaultTitle'),
        description: t('helpFlash.defaultDesc'),
        category: 'other',
        budget: { amount: 0, currency: 'USD', type: 'fixed', effectiveAmount: 0, surgeMultiplier: 1 },
        location: { coordinates: { type: 'Point', coordinates: [0, 0] }, isRemote: false },
      });
    } catch { /* handled in UI */ }
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 240 : 64 }}
        className="hidden md:flex flex-col bg-surface border-r border-border h-screen sticky top-0 overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-4 border-b border-border h-16">
          {sidebarOpen ? (
            <>
              <img src="/assets/logo/logo-full-primary.svg" alt="Skill Rent" className="h-8" />
              <button onClick={toggleSidebar} className="ml-auto p-1 rounded-md hover:bg-surface-2 text-text-muted" aria-label={t('closeSidebar')}>
                <X size={16} />
              </button>
            </>
          ) : (
            <button onClick={toggleSidebar} className="p-1 rounded-md hover:bg-surface-2 text-text-muted mx-auto" aria-label={t('openSidebar')}>
              <Menu size={18} />
            </button>
          )}
        </div>

        <nav className="flex-1 py-4 space-y-0.5 px-2 overflow-y-auto">
          {navItems.map(({ path, icon: Icon, labelKey, badge }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all duration-150 relative ${isActive ? 'bg-primary-light text-primary font-semibold' : 'text-text-secondary hover:bg-surface-2 hover:text-text-primary'}`
              }
            >
              <Icon size={18} className="flex-shrink-0" />
              {sidebarOpen && <span className="truncate">{t(labelKey)}</span>}
              {badge && unreadCount > 0 && (
                <span className="absolute right-2 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-danger text-white text-xs flex items-center justify-center font-bold">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Help Flash in sidebar */}
        <div className={`px-4 py-4 border-t border-border flex ${sidebarOpen ? 'justify-start gap-3 items-center' : 'justify-center'}`}>
          <HelpFlashButton onActivate={handleFlashActivate} />
          {sidebarOpen && <span className="text-xs text-text-muted">{t('helpFlash.label')}</span>}
        </div>

        {/* User mini-card */}
        {user && (
          <NavLink to="/profile" className="flex items-center gap-3 px-4 py-4 border-t border-border hover:bg-surface-2 transition-colors">
            <Avatar src={user.avatar} name={user.displayName} size="sm" isOnline={user.availability?.isAvailableNow} />
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary truncate">{user.displayName}</p>
                <p className="text-xs text-text-muted truncate">@{user.username}</p>
              </div>
            )}
          </NavLink>
        )}
      </motion.aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-auto">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="flex-1"
        >
          <Outlet />
        </motion.div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border flex items-center justify-around px-4 py-2 safe-area-bottom">
        {[navItems[0], navItems[1], navItems[2], navItems[3], navItems[9]].map(({ path, icon: Icon, badge }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `relative flex flex-col items-center p-2 rounded-md text-xs transition-colors ${isActive ? 'text-primary' : 'text-text-muted'}`
            }
          >
            <Icon size={20} />
            {badge && unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-danger text-white text-xs flex items-center justify-center font-bold">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
