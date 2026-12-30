'use client';

import { useState, useTransition } from 'react';
import { resetPatientPasswordAction } from '../../../actions';
import ShareAccess from '../ShareAccess';

export default function ResetPasswordButton({ patientId }: { patientId: string }) {
  const [isPending, startTransition] = useTransition();
  const [birthDate, setBirthDate] = useState('');
  const [result, setResult] = useState<{ error?: string; name?: string; email?: string; tempPassword?: string } | null>(null);

  function handleClick() {
    if (!window.confirm('Redefinir a senha? A senha atual da paciente deixa de funcionar.')) return;
    setResult(null);
    startTransition(async () => setResult(await resetPatientPasswordAction(patientId, birthDate)));
  }

  return (
    <div className="mb-6">
      <label htmlFor="birth_date" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
        Data de nascimento
      </label>
      <input
        id="birth_date"
        type="date"
        value={birthDate}
        onChange={(e) => setBirthDate(e.target.value)}
        className="focus-ring mr-3 rounded-lg border border-black/15 px-3 py-2 text-sm"
      />
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending || !birthDate}
        className="focus-ring rounded-full border border-green px-5 py-2 text-sm font-bold text-green hover:bg-green/10 disabled:opacity-60"
      >
        {isPending ? 'Salvando...' : 'Redefinir senha'}
      </button>
      {result?.error && <p className="mt-3 text-sm text-wine">{result.error}</p>}
      {result?.tempPassword && (
        <div className="mt-3 rounded-xl bg-green/10 p-4 text-sm text-green-deep">
          Senha provisória: <strong>{result.tempPassword}</strong>
          <br />
          Ela só aparece agora — envie à paciente.
          <ShareAccess name={result.name ?? ''} email={result.email ?? ''} password={result.tempPassword} />
        </div>
      )}
    </div>
  );
}
