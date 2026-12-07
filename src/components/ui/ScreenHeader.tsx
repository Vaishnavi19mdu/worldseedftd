import type { ReactNode } from 'react';

interface ScreenHeaderProps {
  kicker: string;
  title: string;
  subtitle: string;
  action?: ReactNode;
}

export function ScreenHeader({ kicker, title, subtitle, action }: ScreenHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[rgba(112,66,20,0.14)] pb-5 min-w-0">
      <div className="max-w-2xl min-w-0 space-y-1.5">
        <p className="text-xs font-medium tracking-wide text-[#52796F] font-ui break-words">
          {kicker}
        </p>
        <h1 className="font-display text-[clamp(1.65rem,3.4vw,2.3rem)] leading-[1.14] font-semibold tracking-tight text-[#030001] break-words">
          {title}
        </h1>
        <p className="text-sm sm:text-base text-[#3B352C] break-words">{subtitle}</p>
      </div>
      {action && <div className="shrink-0 max-w-full">{action}</div>}
    </div>
  );
}

