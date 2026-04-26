import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface ExpiryBarProps {
  expiresAt: string;
  createdAt: string;
  urgency: string;
}

const urgencyColors: Record<string, string> = {
  urgent: '#FF4757',
  today: '#FF8C42',
  week: '#FFD600',
  planned: '#00C896',
};

export const ExpiryBar = ({ expiresAt, createdAt, urgency }: ExpiryBarProps) => {
  const [pct, setPct] = useState(100);

  useEffect(() => {
    const total = new Date(expiresAt).getTime() - new Date(createdAt).getTime();
    const remaining = new Date(expiresAt).getTime() - Date.now();
    setPct(Math.max(0, Math.min(100, (remaining / total) * 100)));

    const interval = setInterval(() => {
      const r = new Date(expiresAt).getTime() - Date.now();
      setPct(Math.max(0, Math.min(100, (r / total) * 100)));
    }, 30000);

    return () => clearInterval(interval);
  }, [expiresAt, createdAt]);

  const color = urgencyColors[urgency] || '#00C896';

  return (
    <div className="w-full h-1 rounded-full bg-surface-2 overflow-hidden" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Time remaining">
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={{ width: `${pct}%` }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.3 }}
      />
    </div>
  );
};
