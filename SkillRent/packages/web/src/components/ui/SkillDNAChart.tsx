import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { SkillDNA, SKILL_CATEGORY_COLORS } from '@skill-rent/shared';

interface SkillDNAChartProps {
  dna: SkillDNA;
  size?: number;
  animated?: boolean;
  showLabels?: boolean;
}

export const SkillDNAChart = ({ dna, size = 200, animated = true, showLabels = false }: SkillDNAChartProps) => {
  const dimensions = useMemo(() => {
    const keys = Object.keys(SKILL_CATEGORY_COLORS);
    return keys.map((key) => ({
      key,
      value: (dna[key as keyof SkillDNA] as number) || 0,
      color: SKILL_CATEGORY_COLORS[key],
    }));
  }, [dna]);

  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = size * 0.4;
  const count = dimensions.length;

  const getPoint = (idx: number, radius: number) => {
    const angle = (idx / count) * 2 * Math.PI - Math.PI / 2;
    return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
  };

  const getLabelPoint = (idx: number) => getPoint(idx, maxRadius + 16);

  const dominantIdx = dimensions.reduce((max, d, i, arr) => (d.value > arr[max].value ? i : max), 0);
  const dominantColor = dimensions[dominantIdx]?.color || '#6C3BFF';

  const polygonPoints = dimensions
    .map((d, i) => {
      const pt = getPoint(i, (d.value / 100) * maxRadius);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  const gridLevels = [20, 40, 60, 80, 100];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-label="Skill DNA Chart">
      {/* Grid polygons */}
      {gridLevels.map((level) => {
        const pts = dimensions.map((_, i) => {
          const p = getPoint(i, (level / 100) * maxRadius);
          return `${p.x},${p.y}`;
        }).join(' ');
        return <polygon key={level} points={pts} fill="none" stroke="#E4E2F5" strokeWidth="0.5" />;
      })}

      {/* Axis lines */}
      {dimensions.map((_, i) => {
        const outer = getPoint(i, maxRadius);
        return <line key={i} x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="#E4E2F5" strokeWidth="0.5" />;
      })}

      {/* DNA polygon */}
      <motion.polygon
        points={polygonPoints}
        fill={`${dominantColor}25`}
        stroke={dominantColor}
        strokeWidth="2"
        strokeLinejoin="round"
        {...(animated ? { initial: { opacity: 0, scale: 0 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 1.2, ease: 'easeOut' } } : {})}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
      />

      {/* Data points */}
      {dimensions.map((d, i) => {
        const pt = getPoint(i, (d.value / 100) * maxRadius);
        return (
          <motion.circle
            key={d.key}
            cx={pt.x}
            cy={pt.y}
            r="3"
            fill={d.color}
            {...(animated ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: i * 0.05 } } : {})}
          />
        );
      })}

      {/* Labels */}
      {showLabels && dimensions.map((d, i) => {
        const lp = getLabelPoint(i);
        return (
          <text key={d.key} x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="middle" fill={d.color} fontSize="9" fontWeight="600">
            {d.key.slice(0, 3).toUpperCase()}
          </text>
        );
      })}
    </svg>
  );
};
