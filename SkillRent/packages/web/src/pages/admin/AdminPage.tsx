import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Users, Target, DollarSign, TrendingUp, AlertTriangle, Shield, BarChart3, Leaf } from 'lucide-react';
import { Card } from '../../components/ui/Card';

const kpis = [
  { label: 'Daily Active Users', value: '2,847', change: '+12%', icon: Users, color: '#6C3BFF' },
  { label: 'Missions Completed', value: '456', change: '+8%', icon: Target, color: '#00C896' },
  { label: 'Revenue (Today)', value: '€12,340', change: '+15%', icon: DollarSign, color: '#FFD600' },
  { label: 'New Signups', value: '89', change: '+23%', icon: TrendingUp, color: '#3D8EFF' },
];

const flaggedItems = [
  { id: 1, type: 'review', text: 'Suspicious 5-star review on user @fake_account', time: '2h ago' },
  { id: 2, type: 'mission', text: 'Potentially fraudulent mission posting', time: '5h ago' },
  { id: 3, type: 'user', text: 'Multiple accounts detected from same IP', time: '1d ago' },
];

export default function AdminPage() {
  const { t } = useTranslation('admin');

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{t('title', 'Admin Dashboard')}</h1>
        <p className="text-text-secondary dark:text-text-secondary-dark mt-1">Platform overview and moderation</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${kpi.color}15` }}>
                <kpi.icon className="w-5 h-5" style={{ color: kpi.color }} />
              </div>
              <span className="text-xs font-medium text-success">{kpi.change}</span>
            </div>
            <p className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{kpi.value}</p>
            <p className="text-xs text-text-muted mt-1">{kpi.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Flagged items */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-warning" />
            <h3 className="font-semibold text-text-primary dark:text-text-primary-dark">Flagged Items</h3>
            <span className="ml-auto px-2 py-0.5 rounded-full bg-danger-light text-danger text-xs font-medium">{flaggedItems.length}</span>
          </div>
          <div className="space-y-3">
            {flaggedItems.map((item) => (
              <div key={item.id} className="flex items-start gap-3 p-3 rounded-xl bg-surface-2 dark:bg-surface-2-dark">
                <Shield className="w-4 h-4 text-warning mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-text-primary dark:text-text-primary-dark">{item.text}</p>
                  <p className="text-xs text-text-muted mt-1">{item.time}</p>
                </div>
                <button className="px-3 py-1 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary-hover transition-colors">Review</button>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick stats */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-text-primary dark:text-text-primary-dark">Platform Health</h3>
          </div>
          <div className="space-y-4">
            {[
              { label: 'Mission Completion Rate', value: 94, color: '#00C896' },
              { label: 'Average Response Time', value: 87, color: '#3D8EFF' },
              { label: 'User Satisfaction', value: 91, color: '#6C3BFF' },
              { label: 'Eco Score Progress', value: 68, color: '#27AE60' },
            ].map((metric) => (
              <div key={metric.label}>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-text-secondary dark:text-text-secondary-dark">{metric.label}</span>
                  <span className="text-sm font-semibold text-text-primary dark:text-text-primary-dark">{metric.value}%</span>
                </div>
                <div className="h-2 rounded-full bg-surface-2 dark:bg-surface-2-dark overflow-hidden">
                  <motion.div className="h-full rounded-full" style={{ backgroundColor: metric.color }}
                    initial={{ width: 0 }} animate={{ width: `${metric.value}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </motion.div>
  );
}
