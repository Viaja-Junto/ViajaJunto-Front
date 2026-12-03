import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

/** Largura de conteúdo do DS: 1200px, margem de 16px no celular e 40px a partir do tablet. */
const Container = ({ children, className }: ContainerProps) => (
  <div
    className={cn(
      'mx-auto w-full max-w-[calc(var(--vj-content-max)+2*var(--vj-margin))] px-margin-mobile sm:px-margin',
      className
    )}
  >
    {children}
  </div>
);

export default Container;
