'use client';

import { useState, useTransition } from 'react';
import { removeShoppingListAction, saveShoppingItemsAction, saveShoppingListAction } from '@/app/biblioteca/actions';

export default function ListaCompras({ patientId, url, itens }: { patientId: string; url?: string; itens: string }) {
  const [texto, setTexto] = useState(itens);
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
      <label htmlFor="itens-lista" className="mt-2 block text-sm text-ink-soft">
        Cole os produtos, um por linha. Para separar por grupo, escreva o nome com dois pontos (ex.: Hortifruti:).
      </label>
      <textarea
        id="itens-lista"
        rows={8}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder={'Hortifruti:\nBanana\nAlface'}
        className="focus-ring mt-2 w-full rounded-xl border border-green/30 bg-cream px-3 py-2 text-base text-ink"
      />
      <button
        type="button"
        disabled={ocupado}
        onClick={() =>
          executar(
            () => saveShoppingItemsAction(patientId, texto),
            texto.trim() ? 'Lista salva. A paciente já pode ver.' : 'Lista apagada.',
          )
        }
        className="focus-ring mt-2 inline-flex min-h-11 items-center rounded-full bg-green px-5 text-sm font-semibold text-cream"
      >
        {ocupado ? 'Aguarde...' : 'Salvar lista'}
      </button>
      <p className="mt-4 text-sm text-ink-soft">PDF do Nutrio (opcional)</p>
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
