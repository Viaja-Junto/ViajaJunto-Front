import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

type ButtonVariant = 'primary' | 'soft' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'h-11 px-5 bg-primary text-on-primary hover:bg-primary-hover',
  soft: 'h-11 px-5 bg-surface-raised text-on-surface shadow-card ring-1 ring-outline ring-inset hover:shadow-hover',
  ghost: 'h-9 px-3 bg-transparent text-on-surface hover:bg-surface-sunken',
  danger: 'h-11 px-5 bg-error text-on-error',
};

/** Botões do DS: button-primary, button-soft, button-ghost e button-danger. */
const Button = ({ variant = 'primary', type = 'button', className, ...props }: ButtonProps) => (
  <button
    type={type}
    className={cn(
      'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full whitespace-nowrap transition duration-(--vj-duration-fast) ease-vj type-label active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50',
      VARIANT_CLASSES[variant],
      className
    )}
    {...props}
  />
);

export default Button;
