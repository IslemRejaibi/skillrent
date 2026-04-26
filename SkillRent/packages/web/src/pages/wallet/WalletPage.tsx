import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import {
  DollarSign, TrendingUp, ArrowUpRight, ArrowDownLeft,
  CreditCard, Download, Coins, Heart, Zap, Clock,
  RefreshCw, ChevronDown, Leaf,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import { Card } from '../../components/ui/Card';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { Skeleton } from '../../components/ui/Skeleton';
import api from '../../services/api';
import { useAuthStore } from '../../stores/auth.store';
import type { ITransaction, WalletBalance, EarningsStats, TransactionType } from '@skill-rent/shared';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const TX_TYPE_CONFIG: Record<TransactionType, { label: string; color: string; income: boolean }> = {
  earning:          { label: 'Mission earned',    color: 'text-success', income: true  },
  tip:              { label: 'Tip received',       color: 'text-success', income: true  },
  streamTip:        { label: 'Stream tip',         color: 'text-success', income: true  },
  legacyRevenue:    { label: 'Legacy revenue',     color: 'text-success', income: true  },
  surgeBonus:       { label: 'Surge bonus',        color: 'text-success', income: true  },
  escrowRelease:    { label: 'Escrow released',    color: 'text-success', income: true  },
  payment:          { label: 'Payment sent',       color: 'text-danger',  income: false },
  payout:           { label: 'Withdrawal',         color: 'text-danger',  income: false },
  escrowHold:       { label: 'Escrow held',        color: 'text-warning', income: false },
  escrowRefund:     { label: 'Refunded',           color: 'text-info',    income: true  },
  solidarityDonation:{ label: 'Solidarity fund',  color: 'text-primary', income: false },
  coinPurchase:     { label: 'Coins purchased',    color: 'text-warning', income: false },
  coinSpend:        { label: 'Coins spent',        color: 'text-warning', income: false },
};

const FILTER_TYPES: { value: string; label: string }[] = [
  { value: '',                 label: 'All' },
  { value: 'earning',          label: 'Earnings' },
  { value: 'tip',              label: 'Tips' },
  { value: 'payout',          label: 'Withdrawals' },
  { value: 'solidarityDonation', label: 'Solidarity' },
  { value: 'escrowHold',      label: 'Escrow' },
];

function fmtDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffH = (now.getTime() - d.getTime()) / 3600000;
  if (diffH < 24) return `Today, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  if (diffH < 48) return `Yesterday, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function fmtMonth(ym: string): string {
  const [y, m] = ym.split('-');
  return new Date(Number(y), Number(m) - 1).toLocaleString('default', { month: 'short' });
}

function downloadCSV(transactions: ITransaction[], currency: string) {
  const headers = ['Date', 'Type', 'Description', 'Amount', 'Status'];
  const rows = transactions.map((tx) => [
    new Date(tx.createdAt).toISOString(),
    tx.type,
    tx.note ?? TX_TYPE_CONFIG[tx.type]?.label ?? tx.type,
    (TX_TYPE_CONFIG[tx.type]?.income ? '+' : '-') + Math.abs(tx.amount).toFixed(2),
    tx.status,
  ]);
  const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = `transactions_${Date.now()}.csv`; a.click();
  URL.revokeObjectURL(url);
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function BalanceSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[0,1,2].map(i => (
        <div key={i} className="card p-5 space-y-2">
          <Skeleton height={12} width="50%" />
          <Skeleton height={28} width="60%" />
          <Skeleton height={28} width={80} rounded="full" />
        </div>
      ))}
    </div>
  );
}

function TxSkeleton() {
  return (
    <div className="space-y-3">
      {[0,1,2,3,4].map(i => (
        <div key={i} className="flex items-center gap-4 p-3 animate-pulse">
          <Skeleton width={40} height={40} rounded="lg" />
          <div className="flex-1 space-y-1.5">
            <Skeleton height={13} width="55%" />
            <Skeleton height={10} width="30%" />
          </div>
          <Skeleton height={13} width={50} />
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function WalletPage() {
  const { t } = useTranslation('wallet');
  const { user } = useAuthStore();
  const [txType, setTxType] = useState('');
  const [txPage, setTxPage] = useState(1);
  const [chartView, setChartView] = useState<'weekly' | 'monthly'>('weekly');

  /* -------- Balance -------- */
  const {
    data: balance, isLoading: loadingBalance, refetch: refetchBalance,
  } = useQuery<WalletBalance>({
    queryKey: ['wallet', 'balance'],
    queryFn: () => api.get('/wallet/balance').then(r => r.data.data),
  });

  /* -------- Transactions -------- */
  const {
    data: txData, isLoading: loadingTx, refetch: refetchTx,
  } = useQuery<{ transactions: ITransaction[]; total: number }>({
    queryKey: ['wallet', 'transactions', txType, txPage],
    queryFn: () =>
      api.get('/wallet/transactions', { params: { page: txPage, limit: 15, ...(txType ? { type: txType } : {}) } })
         .then(r => ({ transactions: r.data.data ?? [], total: r.data.total ?? 0 })),
  });

  /* -------- Earnings stats -------- */
  const {
    data: stats, isLoading: loadingStats,
  } = useQuery<EarningsStats>({
    queryKey: ['wallet', 'stats'],
    queryFn: () => api.get('/wallet/earnings/stats').then(r => r.data.data),
  });

  const transactions = txData?.transactions ?? [];
  const currency  = balance?.currency ?? 'USD';
  const currSym   = currency === 'EUR' ? '€' : '$';

  const ecoKg     = (user as any)?.ecoScore?.totalCo2Saved ?? 0;
  const goalPct   = stats?.monthlyProgress ?? 0;
  const ecoTarget = 500;
  const ecoPct    = Math.min((ecoKg / ecoTarget) * 100, 100);

  const chartData = chartView === 'weekly'
    ? (stats?.weekly ?? []).map(w => ({ label: w.date.slice(5), amount: w.amount }))
    : (stats?.monthly ?? []).map(m => ({ label: fmtMonth(m.month), amount: m.amount }));

  const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
  const item      = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={container} initial="hidden" animate="show"
      className="max-w-3xl mx-auto p-6 space-y-6">

      {/* Title + refresh */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">
          {t('title', 'Skill Wallet')}
        </h1>
        <button
          onClick={() => { refetchBalance(); refetchTx(); }}
          className="p-2 rounded-xl hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors"
          aria-label="Refresh"
        >
          <RefreshCw className="w-4 h-4 text-text-muted" />
        </button>
      </div>

      {/* ===== Balance cards ===== */}
      <motion.div variants={item}>
        {loadingBalance ? <BalanceSkeleton /> : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Main balance */}
            <Card className="bg-gradient-to-br from-primary to-primary-hover text-white border-none md:col-span-1">
              <p className="text-sm opacity-75">{t('balance', 'Available Balance')}</p>
              <p className="text-3xl font-bold mt-1">
                {currSym}{(balance?.availableBalance ?? 0).toFixed(2)}
              </p>
              {(balance?.heldBalance ?? 0) > 0 && (
                <p className="text-xs opacity-60 mt-1">
                  + {currSym}{balance!.heldBalance.toFixed(2)} {t('inEscrow', 'in escrow')}
                </p>
              )}
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => api.post('/wallet/payout').then(() => refetchBalance())}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-medium transition-colors"
                >
                  <CreditCard className="w-3 h-3" />{t('payout', 'Withdraw')}
                </button>
              </div>
            </Card>

            {/* Skill Coins */}
            <Card>
              <p className="text-sm text-text-secondary dark:text-text-secondary-dark">
                {t('skillCoins', 'Skill Coins')}
              </p>
              <p className="text-2xl font-bold text-text-primary dark:text-text-primary-dark mt-1">
                {(balance?.skillCoins ?? 0).toLocaleString()}
              </p>
              <div className="flex items-center gap-1 mt-2 text-xs text-success">
                <Coins className="w-3 h-3" />
                {t('coinsEarned', 'Earned from missions & quests')}
              </div>
            </Card>

            {/* Time Coins */}
            <Card>
              <p className="text-sm text-text-secondary dark:text-text-secondary-dark">
                {t('timeCoins', 'Time Coins')}
              </p>
              <p className="text-2xl font-bold text-text-primary dark:text-text-primary-dark mt-1">
                {balance?.timeCoins ?? 0} TC
              </p>
              <p className="text-xs text-text-muted mt-2">
                = {((balance?.timeCoins ?? 0) * 0.5).toFixed(1)} {t('hours', 'hours')}
              </p>
            </Card>
          </div>
        )}
      </motion.div>

      {/* ===== Monthly goal + Eco Score ===== */}
      <motion.div variants={item} className="grid grid-cols-2 gap-4">
        <Card className="flex items-center gap-4">
          {loadingStats ? (
            <><Skeleton width={64} height={64} rounded="full" /><div className="space-y-1.5"><Skeleton height={14} width={80} /><Skeleton height={10} width={60} /></div></>
          ) : (
            <>
              <ProgressRing value={goalPct} size={64} strokeWidth={5} label="Goal" />
              <div>
                <p className="text-sm font-semibold text-text-primary dark:text-text-primary-dark">
                  {currSym}{((stats?.monthly?.slice(-1)[0]?.amount) ?? 0).toFixed(0)}
                  {stats?.monthlyGoal ? ` / ${currSym}${stats.monthlyGoal}` : ''}
                </p>
                <p className="text-xs text-text-muted">{t('monthlyGoal', 'Monthly goal')}</p>
              </div>
            </>
          )}
        </Card>
        <Card className="flex items-center gap-4">
          <ProgressRing value={ecoPct} size={64} strokeWidth={5} color="#00C896" label="Eco" />
          <div>
            <p className="text-sm font-semibold text-text-primary dark:text-text-primary-dark">
              {ecoKg.toFixed(1)} kg CO2
            </p>
            <p className="text-xs text-text-muted">{t('ecoImpact', 'Saved locally')}</p>
          </div>
        </Card>
      </motion.div>

      {/* ===== Earnings chart ===== */}
      <motion.div variants={item}>
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-text-primary dark:text-text-primary-dark">
              {t('earningsChart', 'Earnings')}
            </h3>
            <div className="flex items-center gap-1 bg-surface-2 dark:bg-surface-2-dark rounded-lg p-0.5">
              {(['weekly', 'monthly'] as const).map(v => (
                <button key={v} onClick={() => setChartView(v)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all
                    ${chartView === v ? 'bg-primary text-white shadow-sm' : 'text-text-muted hover:text-text-secondary dark:hover:text-text-secondary-dark'}`}>
                  {v === 'weekly' ? t('weekly', 'Week') : t('monthly', 'Month')}
                </button>
              ))}
            </div>
          </div>

          {loadingStats ? (
            <Skeleton height={160} rounded="md" />
          ) : chartData.length === 0 ? (
            <div className="h-40 flex items-center justify-center">
              <p className="text-sm text-text-muted">{t('noData', 'No earnings data yet')}</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              {chartView === 'weekly' ? (
                <AreaChart data={chartData} margin={{ top: 4, right: 0, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="earningsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6C3BFF" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#6C3BFF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border, #E4E2F5)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#A09EC0' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#A09EC0' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(v: number) => [`${currSym}${v.toFixed(2)}`, t('earnings', 'Earnings')]}
                    contentStyle={{ background: 'var(--color-surface, #fff)', border: '1px solid var(--color-border, #E4E2F5)', borderRadius: 8, fontSize: 12 }}
                  />
                  <Area type="monotone" dataKey="amount" stroke="#6C3BFF" strokeWidth={2} fill="url(#earningsGrad)" />
                </AreaChart>
              ) : (
                <BarChart data={chartData} margin={{ top: 4, right: 0, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border, #E4E2F5)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#A09EC0' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#A09EC0' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(v: number) => [`${currSym}${v.toFixed(2)}`, t('earnings', 'Earnings')]}
                    contentStyle={{ background: 'var(--color-surface, #fff)', border: '1px solid var(--color-border, #E4E2F5)', borderRadius: 8, fontSize: 12 }}
                  />
                  <Bar dataKey="amount" fill="#6C3BFF" radius={[4,4,0,0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          )}
        </Card>
      </motion.div>

      {/* ===== Transactions ===== */}
      <motion.div variants={item}>
        <Card>
          {/* Header */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h3 className="font-semibold text-text-primary dark:text-text-primary-dark">
              {t('transactions', 'Transactions')}
            </h3>
            <div className="flex items-center gap-2">
              {/* Type filter */}
              <div className="relative">
                <select
                  value={txType}
                  onChange={(e) => { setTxType(e.target.value); setTxPage(1); }}
                  className="appearance-none pl-3 pr-7 py-1.5 rounded-lg bg-surface-2 dark:bg-surface-2-dark text-xs text-text-primary dark:text-text-primary-dark outline-none cursor-pointer"
                >
                  {FILTER_TYPES.map(f => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-text-muted pointer-events-none" />
              </div>

              {/* CSV export */}
              <button
                onClick={() => transactions.length > 0 && downloadCSV(transactions, currency)}
                disabled={transactions.length === 0}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-2 dark:bg-surface-2-dark text-xs text-text-secondary dark:text-text-secondary-dark hover:bg-surface-3 dark:hover:bg-surface-3-dark transition-colors disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" />CSV
              </button>
            </div>
          </div>

          {/* List */}
          {loadingTx ? (
            <TxSkeleton />
          ) : transactions.length === 0 ? (
            <div className="py-12 text-center">
              <DollarSign className="w-8 h-8 text-text-muted mx-auto mb-2" />
              <p className="text-sm text-text-muted">{t('noTransactions', 'No transactions yet')}</p>
            </div>
          ) : (
            <div className="space-y-1">
              {transactions.map((tx) => {
                const cfg = TX_TYPE_CONFIG[tx.type] ?? { label: tx.type, color: 'text-text-muted', income: true };
                const isIncome = cfg.income;
                const Icon = isIncome ? ArrowDownLeft : ArrowUpRight;

                return (
                  <motion.div
                    key={tx._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface-2 dark:hover:bg-surface-2-dark transition-colors"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
                      ${isIncome ? 'bg-success-light dark:bg-success/10' : 'bg-danger-light dark:bg-danger/10'}`}>
                      {tx.type === 'solidarityDonation' ? (
                        <Heart className="w-4 h-4 text-primary" />
                      ) : tx.type === 'surgeBonus' ? (
                        <Zap className="w-4 h-4 text-warning" />
                      ) : tx.type === 'escrowHold' || tx.type === 'escrowRelease' ? (
                        <Clock className="w-4 h-4 text-info" />
                      ) : tx.type === 'legacyRevenue' ? (
                        <TrendingUp className="w-4 h-4 text-success" />
                      ) : (
                        <Icon className={`w-4 h-4 ${cfg.color}`} />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary dark:text-text-primary-dark truncate">
                        {tx.note ?? cfg.label}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-xs text-text-muted">{fmtDate(tx.createdAt)}</p>
                        {tx.status === 'held' && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-warning-light dark:bg-warning/10 text-warning font-medium">
                            {t('held', 'Held')}
                          </span>
                        )}
                        {tx.status === 'refunded' && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-info-light dark:bg-info/10 text-info font-medium">
                            {t('refunded', 'Refunded')}
                          </span>
                        )}
                        {tx.status === 'failed' && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-danger-light dark:bg-danger/10 text-danger font-medium">
                            {t('failed', 'Failed')}
                          </span>
                        )}
                      </div>
                    </div>

                    <span className={`text-sm font-bold flex-shrink-0 ${isIncome ? 'text-success' : 'text-text-primary dark:text-text-primary-dark'}`}>
                      {isIncome ? '+' : '-'}{currSym}{Math.abs(tx.amount).toFixed(2)}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {(txData?.total ?? 0) > 15 && (
            <div className="flex items-center justify-between pt-4 border-t border-border dark:border-border-dark mt-2">
              <button
                onClick={() => setTxPage(p => Math.max(1, p - 1))}
                disabled={txPage === 1}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-surface-2 dark:bg-surface-2-dark text-text-secondary dark:text-text-secondary-dark disabled:opacity-40 hover:bg-surface-3 dark:hover:bg-surface-3-dark transition-colors"
              >
                {t('prev', 'Previous')}
              </button>
              <span className="text-xs text-text-muted">
                {t('page', 'Page')} {txPage} / {Math.ceil((txData?.total ?? 0) / 15)}
              </span>
              <button
                onClick={() => setTxPage(p => p + 1)}
                disabled={txPage >= Math.ceil((txData?.total ?? 0) / 15)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-surface-2 dark:bg-surface-2-dark text-text-secondary dark:text-text-secondary-dark disabled:opacity-40 hover:bg-surface-3 dark:hover:bg-surface-3-dark transition-colors"
              >
                {t('next', 'Next')}
              </button>
            </div>
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
}
