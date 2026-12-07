import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utilities';

type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#01411C] text-[#F5F2E9] hover:bg-[#2E8B57] border border-transparent',
  secondary:
    'bg-[#E2DFD2] text-[#030001] hover:bg-[#C8D5B9] border border-[rgba(112,66,20,0.16)]',
  accent:
    'bg-[#EAAB6F] text-[#030001] hover:bg-[#F7D9BC] border border-[rgba(112,66,20,0.2)]',
  ghost:
    'bg-transparent text-[#01411C] hover:bg-[#E2DFD2]/60 border border-transparent',
};

export function Button({
  variant = 'primary',
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-[10px] px-4 sm:px-5 py-2.5 min-h-[44px] md:min-h-[40px] max-w-full text-sm font-medium text-center leading-snug cursor-pointer transition-colors duration-150 disabled:opacity-45 disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant],
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

