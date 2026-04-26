import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
  padding?: 'sm' | 'md' | 'lg';
}

export function Card({ children, className = '', hover = false, onClick, padding = 'md' }: CardProps) {
  const paddings = { sm: 'p-3', md: 'p-5', lg: 'p-6' };

  return (
    <motion.div
      className={`bg-surface dark:bg-surface-dark rounded-xl border border-border dark:border-border-dark ${paddings[padding]} ${hover ? 'cursor-pointer' : ''} ${className}`}
      whileHover={hover ? { scale: 1.02, boxShadow: '0 8px 32px rgba(108,59,255,0.16)' } : undefined}
      whileTap={hover ? { scale: 0.98 } : undefined}
      onClick={onClick}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {children}
    </motion.div>
  );
}

export function CardHeader({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mb-4 ${className}`}>{children}</div>;
}

export function CardContent({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

export function CardFooter({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mt-4 pt-4 border-t border-border dark:border-border-dark ${className}`}>{children}</div>;
}
