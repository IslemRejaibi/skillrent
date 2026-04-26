import { Leaf, TreePine } from 'lucide-react';

interface EcoScoreBadgeProps {
  co2SavedKg: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

function formatCO2(kg: number): string {
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)}t`;
  if (kg >= 1) return `${kg.toFixed(1)}kg`;
  return `${(kg * 1000).toFixed(0)}g`;
}

export function EcoScoreBadge({ co2SavedKg, size = 'md', showLabel = true }: EcoScoreBadgeProps) {
  if (co2SavedKg <= 0) return null;

  const treesPlanted = Math.floor(co2SavedKg / 100);
  const sizes = { sm: 'text-xs px-1.5 py-0.5 gap-0.5', md: 'text-sm px-2 py-1 gap-1', lg: 'text-base px-3 py-1.5 gap-1.5' };
  const iconSize = { sm: 10, md: 14, lg: 18 };

  return (
    <div className={`inline-flex items-center ${sizes[size]} rounded-full font-medium bg-success-light dark:bg-success/20 text-success border border-success/30`}>
      {treesPlanted > 0 ? <TreePine size={iconSize[size]} /> : <Leaf size={iconSize[size]} />}
      <span>{formatCO2(co2SavedKg)}</span>
      {showLabel && size !== 'sm' && <span className="opacity-70 text-xs">CO₂ saved</span>}
    </div>
  );
}
