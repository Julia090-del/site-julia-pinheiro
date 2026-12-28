'use client';

import { useState, useTransition } from 'react';
import { removeShoppingListAction, saveShoppingListAction } from '@/app/biblioteca/actions';

export default function ListaCompras({ patientId, url }: { patientId: string; url?: string }) {
  const [mensagem, setMensagem] = useState('');
  const [confirmando, setConfirmando] = useState(false);
  const [ocupado, startTransition] = useTransition();

  function executar(acao: () => Promise<{ error?: string }>, sucesso: string) {
    setMensagem('');
    startTransition(async () => {
      try {
        const r = await acao();
        setMensagem(r.error ?? sucesso);
        setConfirmando(false);
      } catch {
        setMensagem('Não foi possível concluir agora. Tente de novo.');
      }
    });
  }

  function enviar(e: React.ChangeEvent<HTMLInputElement>) {
    const pdf = e.target.files?.[0];
    e.target.value = '';
    if (!pdf) return;
    const form = new FormData();
    form.set('pdf', pdf);
    executar(() => saveShoppingListAction(patientId, form), 'Lista enviada. A paciente já pode ver.');
  }

  const acao = 'focus-ring inline-flex min-h-11 items-center text-sm font-semibold underline';

  return (
    <section className="mb-6">
      <p className="text-sm font-semibold text-green">Lista de compras</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-green px-5 text-sm font-semibold text-green focus-within:outline focus-within:outline-2">
          {ocupado ? 'Aguarde...' : url ? 'Trocar PDF' : 'Enviar PDF do Nutrio'}
          <input type="file" accept="application/pdf" className="sr-only" disabled={ocupado} onChange={enviar} />
        </label>
        {url && (
          <>
            <a href={url} target="_blank" rel="noopener noreferrer" className={`${acao} text-green`}>
              Ver lista
            </a>
            {confirmando ? (
              <>
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => executar(() => removeShoppingListAction(patientId), 'Lista removida.')}
                  className={`${acao} text-wine`}
                >
                  Sim, remover
                </button>
                <button type="button" disabled={ocupado} onClick={() => setConfirmando(false)} className={`${acao} text-ink-soft`}>
                  Não
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setConfirmando(true)} className={`${acao} text-wine`}>
                Remover
              </button>
            )}
          </>
        )}
      </div>
      <p aria-live="polite" className="mt-1 text-sm text-wine">
        {mensagem}
      </p>
    </section>
  );
}
