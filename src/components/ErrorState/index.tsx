import Button from '@/components/Button';
import { cn } from '@/utils/cn';
import { getErrorMessage } from '@/utils/errorMessage';

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  className?: string;
}

/** Erro do DS: diz o que houve e como resolver, sem "Ops!" nem pedido de desculpas. */
const ErrorState = ({ error, onRetry, className }: ErrorStateProps) => (
  <div
    role="alert"
    className={cn(
      'flex flex-col items-start gap-md rounded-lg bg-surface-sunken p-lg text-on-surface type-body',
      className
    )}
  >
    <p className="m-0">{getErrorMessage(error)}</p>
    {onRetry && (
      <Button variant="soft" onClick={onRetry}>
        Tentar de novo
      </Button>
    )}
  </div>
);

export default ErrorState;
