import { useState, type ComponentProps } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import TextField from '@/components/TextField';

type PasswordFieldProps = Omit<ComponentProps<typeof TextField>, 'type' | 'endSlot'>;

/** Campo de senha com o botão de mostrar, que evita digitar duas vezes para conferir. */
function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      endSlot={
        <button
          type="button"
          aria-label="Mostrar senha"
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
          className="flex size-10 cursor-pointer items-center justify-center rounded-full text-on-surface-muted hover:bg-surface-sunken hover:text-on-surface"
        >
          <Icon size={18} strokeWidth={1.75} aria-hidden />
        </button>
      }
    />
  );
}

export default PasswordField;
