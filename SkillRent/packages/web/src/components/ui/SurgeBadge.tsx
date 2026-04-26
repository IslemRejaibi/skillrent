import { motion } from 'framer-motion';
import { Flame, TrendingUp } from 'lucide-react';

interface SurgeBadgeProps {
  multiplier: number;
  level?: 'normal' | 'moderate' | 'high' | 'critical' | 'maximum';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const levelColors: Record<string, { bg: string; text: string; border: string }> = {
  normal: { bg: 'bg-success-light', text: 'text-success', border: 'border-success/30' },
  moderate: { bg: 'bg-accent/10', text: 'text-accent-hover', border: 'border-accent/30' },
  high: { bg: 'bg-warning-light', text: 'text-warning', border: 'border-warning/30' },
  critical: { bg: 'bg-danger-light', text: 'text-danger', border: 'border-danger/30' },
  maximum: { bg: 'bg-danger-light', text: 'text-danger', border: 'border-danger/50' },
};

export function SurgeBadge({ multiplier, level = 'normal', size = 'md', showLabel = true }: SurgeBadgeProps) {
  if (multiplier <= 1.0) return null;

  const colors = levelColors[level] || levelColors.moderate;
  const sizes = { sm: 'text-xs px-1.5 py-0.5 gap-0.5', md: 'text-sm px-2 py-1 gap-1', lg: 'text-base px-3 py-1.5 gap-1.5' };
  const iconSize = { sm: 10, md: 14, lg: 18 };

  const isExtreme = level === 'critical' || level === 'maximum';

  return (
    <motion.div
      className={`inline-flex items-center ${sizes[size]} rounded-full font-semibold border ${colors.bg} ${colors.text} ${colors.border}`}
      animate={isExtreme ? { scale: [1, 1.05, 1] } : undefined}
      transition={isExtreme ? { repeat: Infinity, duration: 1.5 } : undefined}
    >
      {isExtreme ? (
        <motion.div animate={{ rotate: [0, -10, 10, 0] }} transition={{ repeat: Infinity, duration: 0.6 }}>
          <Flame size={iconSize[size]} />
        </motion.div>
      ) : (
        <TrendingUp size={iconSize[size]} />
      )}
      <span>×{multiplier.toFixed(1)}</span>
      {showLabel && size !== 'sm' && <span className="opacity-70 text-xs">Surge</span>}
    </motion.div>
  );
}
