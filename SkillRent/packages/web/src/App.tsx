import { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuthStore } from './stores/auth.store';
import { useUIStore } from './stores/ui.store';
import { useSocket } from './hooks/useSocket';
import { isRTL } from './i18n/index';
import { useTranslation } from 'react-i18next';

// Layouts
import { AppLayout } from './components/layouts/AppLayout';
import { AuthLayout } from './components/layouts/AuthLayout';
import { MissionCardSkeleton } from './components/ui/Skeleton';

// Auth pages
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const OnboardingPage = lazy(() => import('./pages/auth/OnboardingPage'));

// App pages
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'));
const SkillPulsePage = lazy(() => import('./pages/missions/SkillPulsePage'));
const MissionDetailPage = lazy(() => import('./pages/missions/MissionDetailPage'));
const CreateMissionPage = lazy(() => import('./pages/missions/CreateMissionPage'));
const ProfilePage = lazy(() => import('./pages/profile/ProfilePage'));
const MessagingPage = lazy(() => import('./pages/messaging/MessagingPage'));
const WalletPage = lazy(() => import('./pages/wallet/WalletPage'));
const SkillAcademyPage = lazy(() => import('./pages/academy/SkillAcademyPage'));
const SkillArenaPage = lazy(() => import('./pages/arena/SkillArenaPage'));
const SkillStreamPage = lazy(() => import('./pages/stream/SkillStreamPage'));
const SkillLegacyPage = lazy(() => import('./pages/legacy/SkillLegacyPage'));
const SkillPassportPage = lazy(() => import('./pages/passport/SkillPassportPage'));
const SettingsPage = lazy(() => import('./pages/settings/SettingsPage'));
const AdminPage = lazy(() => import('./pages/admin/AdminPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

const PublicOnlyRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore();
  return !isAuthenticated ? <>{children}</> : <Navigate to="/dashboard" replace />;
};

const PageFallback = () => (
  <div className="p-6 space-y-4">
    {Array.from({ length: 3 }).map((_, i) => <MissionCardSkeleton key={i} />)}
  </div>
);

export default function App() {
  const { refreshUser, isAuthenticated } = useAuthStore();
  const { theme } = useUIStore();
  const { i18n } = useTranslation();
  useSocket();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated) refreshUser();
  }, [isAuthenticated]);

  useEffect(() => {
    const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', isDark);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = isRTL(i18n.language) ? 'rtl' : 'ltr';
  }, [i18n.language]);

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<PageFallback />}>
        <Routes location={location} key={location.pathname}>
          {/* Auth routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
            <Route path="/register" element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />
            <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPasswordPage /></PublicOnlyRoute>} />
          </Route>

          {/* Onboarding */}
          <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />

          {/* App routes */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/missions" element={<SkillPulsePage />} />
            <Route path="/missions/new" element={<CreateMissionPage />} />
            <Route path="/missions/:id" element={<MissionDetailPage />} />
            <Route path="/profile/:username?" element={<ProfilePage />} />
            <Route path="/messages" element={<MessagingPage />} />
            <Route path="/messages/:conversationId" element={<MessagingPage />} />
            <Route path="/wallet" element={<WalletPage />} />
            <Route path="/academy" element={<SkillAcademyPage />} />
            <Route path="/arena" element={<SkillArenaPage />} />
            <Route path="/stream" element={<SkillStreamPage />} />
            <Route path="/legacy" element={<SkillLegacyPage />} />
            <Route path="/passport" element={<SkillPassportPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/admin/*" element={<AdminPage />} />
          </Route>

          {/* Public profile */}
          <Route path="/@:username" element={<ProfilePage />} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
}
