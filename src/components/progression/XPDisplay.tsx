import { Sparkles } from 'lucide-react';
import { cn } from '../../utilities';

interface XPDisplayProps {
  totalXp: number;
  className?: string;
}

export function XPDisplay({ totalXp, className }: XPDisplayProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-semibold text-[#704214] tabular-nums',
        className
      )}
    >
      <Sparkles className="w-3.5 h-3.5 text-[#2E8B57] shrink-0" aria-hidden="true" />
      <span>{totalXp.toLocaleString()} XP</span>
    </span>
  );
}
