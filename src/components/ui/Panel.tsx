import type { CSSProperties, ReactNode } from 'react';
import { cn } from '../../utilities';

type PanelTone = 'default' | 'linen' | 'meadow' | 'sand';

interface PanelProps {
  tone?: PanelTone;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

const TONE_CLASSES: Record<PanelTone, string> = {
  default: 'bg-[#FAF8F2] border border-[rgba(112,66,20,0.14)] shadow-[0_2px_10px_rgba(3,0,1,0.04)]',
  linen: 'bg-[#E2DFD2]/65 border border-[rgba(112,66,20,0.14)]',
  meadow: 'bg-[#C8D5B9]/40 border border-[rgba(1,65,28,0.16)]',
  sand: 'bg-[#F7D9BC]/45 border border-[rgba(112,66,20,0.16)]',
};

export function Panel({ tone = 'default', className, style, children }: PanelProps) {
  return (
    <section
      style={style}
      className={cn('rounded-[14px] p-5 sm:p-6', TONE_CLASSES[tone], className)}
    >
      {children}
    </section>
  );
}
