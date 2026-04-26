import { ImgHTMLAttributes } from 'react';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps extends ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  name?: string;
  size?: AvatarSize;
  isOnline?: boolean;
  isEnRoute?: boolean;
}

const sizeMap: Record<AvatarSize, { container: string; text: string; indicator: string }> = {
  xs: { container: 'h-6 w-6', text: 'text-xs', indicator: 'h-2 w-2 border' },
  sm: { container: 'h-8 w-8', text: 'text-xs', indicator: 'h-2.5 w-2.5 border' },
  md: { container: 'h-10 w-10', text: 'text-sm', indicator: 'h-3 w-3 border-2' },
  lg: { container: 'h-14 w-14', text: 'text-lg', indicator: 'h-3.5 w-3.5 border-2' },
  xl: { container: 'h-20 w-20', text: 'text-2xl', indicator: 'h-4 w-4 border-2' },
};

const getInitials = (name: string): string =>
  name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase();

export const Avatar = ({ src, name, size = 'md', isOnline, isEnRoute, className = '', ...props }: AvatarProps) => {
  const s = sizeMap[size];

  return (
    <div className={`relative inline-flex flex-shrink-0 ${className}`}>
      <div className={`${s.container} rounded-full overflow-hidden bg-primary-light border border-border`}>
        {src ? (
          <img
            src={src}
            alt={name || 'Avatar'}
            loading="lazy"
            className="h-full w-full object-cover"
            {...props}
          />
        ) : (
          <div className={`h-full w-full flex items-center justify-center font-semibold text-primary ${s.text}`}>
            {name ? getInitials(name) : '?'}
          </div>
        )}
      </div>
      {(isOnline !== undefined || isEnRoute) && (
        <span
          className={`absolute bottom-0 right-0 block rounded-full ${s.indicator} border-surface ${isEnRoute ? 'bg-warning' : isOnline ? 'bg-success' : 'bg-text-muted'}`}
          aria-label={isEnRoute ? 'En route' : isOnline ? 'Online' : 'Offline'}
        />
      )}
    </div>
  );
};
