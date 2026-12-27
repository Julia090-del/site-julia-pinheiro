'use client';

import { useState, useTransition } from 'react';
import { deleteMealPhotoAction } from './actions';

type Props = { id: string; refeicao: string; url?: string; hora: string };

export default function FotoEnviada({ id, refeicao, url, hora }: Props) {
  const [confirmando, setConfirmando] = useState(false);
  const [erro, setErro] = useState('');
  const [apagando, startTransition] = useTransition();

  function apagar() {
    setErro('');
    startTransition(async () => {
      try {
        const r = await deleteMealPhotoAction(id);
        if (r.error) setErro(r.error);
      } catch {
        setErro('Não foi possível apagar a foto agora. Tente de novo.');
      }
    });
  }

  const acao = 'focus-ring inline-flex min-h-11 items-center text-sm font-semibold underline';

  return (
    <div className="mt-3 flex items-center gap-3">
      {url && (
        // eslint-disable-next-line @next/next/no-img-element -- link temporário e privado
        <img src={url} alt={`${refeicao}, enviada às ${hora}`} className="h-16 w-16 flex-shrink-0 rounded-xl object-cover" />
      )}
      <div>
        <p className="text-sm font-semibold text-green">
          {refeicao} · {hora}
        </p>
        {confirmando ? (
          <div className="flex flex-wrap items-center gap-x-4">
            <span className="text-sm text-ink">Apagar esta foto?</span>
            <button type="button" onClick={apagar} disabled={apagando} className={`${acao} text-wine`}>
              {apagando ? 'Apagando...' : 'Sim, apagar'}
            </button>
            <button type="button" onClick={() => setConfirmando(false)} disabled={apagando} className={`${acao} text-ink-soft`}>
              Não
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmando(true)} className={`${acao} text-wine`}>
            Apagar
          </button>
        )}
        <p aria-live="polite" className="text-sm text-wine">
          {erro}
        </p>
      </div>
    </div>
  );
}
