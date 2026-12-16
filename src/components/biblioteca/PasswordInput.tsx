'use client';

import { useState } from 'react';
import { Icon } from '@/lib/biblioteca/icons';

// Campo de senha com botão para mostrar/esconder o que foi digitado.
export default function PasswordInput({
  id,
  value,
  onChange,
  autoComplete = 'current-password',
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: 'current-password' | 'new-password';
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        name={id}
        autoComplete={autoComplete}
        type={visible ? 'text' : 'password'}
        required
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="focus-ring w-full rounded-lg border border-black/15 py-2.5 pl-3 pr-11 text-sm"
        placeholder="••••••••"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Esconder senha' : 'Mostrar senha'}
        className="focus-ring absolute right-1 top-1/2 -translate-y-1/2 rounded-md p-2 text-ink-soft hover:text-wine"
      >
        <Icon name={visible ? 'eyeOff' : 'eye'} size={18} />
      </button>
    </div>
  );
}
