'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { deletePatientAction } from '../../../actions';

export default function DeleteAccessButton({ patientId, name }: { patientId: string; name: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    const ok = window.confirm(
      `Apagar o acesso de ${name}? O login, os favoritos e o histórico de análises serão apagados para sempre.`
    );
    if (!ok) return;
    setError(null);
    startTransition(async () => {
      const res = await deletePatientAction(patientId);
      if (res.error) setError(res.error);
      else router.push('/biblioteca/admin/pacientes');
    });
  }

  return (
    <div className="mt-10 border-t border-black/10 pt-6">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className="focus-ring rounded-full border border-wine px-5 py-2 text-sm font-bold text-wine hover:bg-wine/10 disabled:opacity-60"
      >
        {isPending ? 'Apagando...' : 'Apagar acesso'}
      </button>
      <p className="mt-2 text-xs text-ink-soft">Não dá para desfazer.</p>
      {error && <p className="mt-2 text-sm text-wine">{error}</p>}
    </div>
  );
}
