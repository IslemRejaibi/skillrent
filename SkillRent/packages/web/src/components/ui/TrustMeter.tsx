import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Shield, Star, Zap } from 'lucide-react';
import { TrustScore } from '@skill-rent/shared';
import { useTranslation } from 'react-i18next';

interface TrustMeterProps {
  trustScore: TrustScore;
  size?: 'sm' | 'md' | 'lg';
  showDetails?: boolean;
}

type BadgeKey = 'none' | 'trusted' | 'top_skillee' | 'elite';

const badgeConfig: Record<BadgeKey, { color: string; label: string }> = {
  none: { color: '#A09EC0', label: 'Standard' },
  trusted: { color: '#00C896', label: 'Trusted' },
  top_skillee: { color: '#3D8EFF', label: 'Top Skillee' },
  elite: { color: '#FFD600', label: 'Elite' },
};

export const TrustMeter = ({ trustScore, size = 'md', showDetails }: TrustMeterProps) => {
  const { t } = useTranslation('profile');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const dimensions = { sm: 48, md: 72, lg: 96 };
  const dim = dimensions[size];
  const stroke = size === 'sm' ? 4 : size === 'md' ? 6 : 8;
  const badge = badgeConfig[(trustScore.badge as BadgeKey)] ?? badgeConfig.none;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cx = dim / 2;
    const cy = dim / 2;
    const r = (dim - stroke * 2) / 2;
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (trustScore.total / 100) * 2 * Math.PI;

    ctx.clearRect(0, 0, dim, dim);

    // Background arc
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    ctx.strokeStyle = '#E4E2F5';
    ctx.lineWidth = stroke;
    ctx.stroke();

    // Progress arc
    ctx.beginPath();
    ctx.arc(cx, cy, r, startAngle, endAngle);
    ctx.strokeStyle = badge.color;
    ctx.lineWidth = stroke;
    ctx.lineCap = 'round';
    ctx.stroke();
  }, [trustScore.total, dim, stroke, badge.color]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex items-center justify-center">
        <canvas ref={canvasRef} width={dim} height={dim} aria-label={`Trust score: ${trustScore.total}`} />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold text-text-primary ${size === 'sm' ? 'text-xs' : size === 'md' ? 'text-sm' : 'text-lg'}`}>
            {trustScore.total}
          </span>
        </div>
      </div>

      {trustScore.badge !== 'none' && (
        <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium" style={{ background: `${badge.color}20`, color: badge.color }}>
          <Shield size={10} />
          {badge.label}
        </span>
      )}

      {showDetails && (
        <div className="w-full space-y-2 mt-2">
          {Object.entries({
            reliability: trustScore.reliability,
            reactivity: trustScore.reactivity,
            quality: trustScore.quality,
            punctuality: trustScore.punctuality,
            loyalty: trustScore.loyalty,
            verification: trustScore.verification,
          }).map(([key, value]) => (
            <div key={key} className="flex items-center gap-2">
              <span className="text-xs text-text-muted w-24 capitalize">{t(`trust.${key}`)}</span>
              <div className="flex-1 h-1.5 rounded-full bg-surface-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${value}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="h-full rounded-full bg-primary"
                />
              </div>
              <span className="text-xs font-medium text-text-secondary w-8 text-right">{value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
