import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface HelpFlashButtonProps {
  onActivate: () => void;
  disabled?: boolean;
}

const HOLD_DURATION = 2000;

export const HelpFlashButton = ({ onActivate, disabled }: HelpFlashButtonProps) => {
  const { t } = useTranslation('missions');
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRef = useRef<number>(0);

  const startHold = useCallback(() => {
    if (disabled) return;
    setIsHolding(true);
    startRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startRef.current;
      const pct = Math.min((elapsed / HOLD_DURATION) * 100, 100);
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(intervalRef.current!);
        setIsHolding(false);
        setProgress(0);
        onActivate();
      }
    }, 30);
  }, [disabled, onActivate]);

  const cancelHold = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsHolding(false);
    setProgress(0);
  }, []);

  return (
    <div className="flex flex-col items-center gap-2">
      <motion.button
        className={`relative w-16 h-16 rounded-full bg-danger shadow-lg flex items-center justify-center text-white overflow-hidden ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onPointerDown={startHold}
        onPointerUp={cancelHold}
        onPointerLeave={cancelHold}
        whileTap={disabled ? undefined : { scale: 0.95 }}
        aria-label={t('helpFlash.label')}
        aria-disabled={disabled}
      >
        {isHolding && (
          <motion.div
            className="absolute inset-0 rounded-full bg-white/20"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: HOLD_DURATION / 1000, ease: 'linear' }}
          />
        )}
        <svg className="absolute inset-0" viewBox="0 0 64 64" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="32" cy="32" r="28" fill="none" stroke="white" strokeWidth="3" strokeOpacity="0.3" />
          <motion.circle
            cx="32" cy="32" r="28"
            fill="none"
            stroke="white"
            strokeWidth="3"
            strokeDasharray={`${2 * Math.PI * 28}`}
            strokeDashoffset={`${2 * Math.PI * 28 * (1 - progress / 100)}`}
            strokeLinecap="round"
          />
        </svg>
        <Zap size={24} className={isHolding ? 'animate-bounce' : ''} />
      </motion.button>
      <span className="text-xs text-text-muted text-center">
        {isHolding ? t('helpFlash.holding') : t('helpFlash.hold')}
      </span>
    </div>
  );
};
