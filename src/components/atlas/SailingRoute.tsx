import type { SailingRouteSpec } from '../../types';

interface SailingRouteProps {
  route: SailingRouteSpec;
  isHighlighted: boolean;
  isActive: boolean;
}

export function SailingRoute({
  route,
  isHighlighted,
  isActive,
}: SailingRouteProps) {
  return (
    <path
      d={route.path}
      fill="none"
      stroke={isHighlighted ? '#E1DE33' : '#F7D9BC'}
      strokeWidth={isHighlighted ? 2.8 : 2.1}
      strokeDasharray={isActive ? '6 7' : '3 9'}
      strokeOpacity={isActive ? (isHighlighted ? 0.92 : 0.72) : 0.36}
      strokeLinecap="round"
    />
  );
}
