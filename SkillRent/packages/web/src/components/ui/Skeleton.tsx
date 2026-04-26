import { HTMLAttributes } from 'react';

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  width?: string | number;
  height?: string | number;
  rounded?: 'sm' | 'md' | 'lg' | 'full';
}

const roundedMap = { sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg', full: 'rounded-full' };

export const Skeleton = ({ width, height, rounded = 'md', className = '', style, ...props }: SkeletonProps) => (
  <div
    className={`animate-pulse bg-surface-2 dark:bg-surface-2-dark ${roundedMap[rounded]} ${className}`}
    style={{ width, height, ...style }}
    aria-hidden="true"
    {...props}
  />
);

export const MissionCardSkeleton = () => (
  <div className="card p-4 space-y-3">
    <div className="flex items-start gap-3">
      <Skeleton width={40} height={40} rounded="lg" />
      <div className="flex-1 space-y-2">
        <Skeleton height={16} rounded="sm" />
        <Skeleton height={12} width="60%" rounded="sm" />
      </div>
    </div>
    <Skeleton height={4} rounded="full" />
    <div className="flex gap-2">
      <Skeleton height={24} width={80} rounded="full" />
      <Skeleton height={24} width={60} rounded="full" />
    </div>
  </div>
);

export const ProfileCardSkeleton = () => (
  <div className="card p-6 space-y-4">
    <div className="flex items-center gap-4">
      <Skeleton width={64} height={64} rounded="full" />
      <div className="space-y-2 flex-1">
        <Skeleton height={20} width="50%" />
        <Skeleton height={14} width="35%" />
      </div>
    </div>
    <div className="flex gap-2">
      {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} height={28} width={70} rounded="full" />)}
    </div>
    <Skeleton height={60} rounded="md" />
  </div>
);
