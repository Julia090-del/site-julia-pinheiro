'use client';

import { useState, useTransition } from 'react';
import { reduzirFoto } from '@/lib/analise/reduzir-foto';
import { sendMealPhotoAction } from './actions';

export default function EnviarFoto({ refeicao }: { refeicao: string }) {
  const [comentario, setComentario] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, startTransition] = useTransition();

  function enviar(e: React.ChangeEvent<HTMLInputElement>) {
    const original = e.target.files?.[0];
    e.target.value = '';
    if (!original) return;
    setErro('');
    startTransition(async () => {
      try {
        const form = new FormData();
        form.set('foto', await reduzirFoto(original));
        form.set('refeicao', refeicao);
        form.set('comentario', comentario);
        const r = await sendMealPhotoAction(form);
        if (r.error) return setErro(r.error);
        setComentario('');
      } catch {
        setErro('Não foi possível enviar a foto agora. Tente de novo.');
      }
    });
  }

  return (
    <div className="mt-3">
      <input
        aria-label={`Comentário sobre ${refeicao} (opcional)`}
        placeholder="Comentário (opcional)"
        maxLength={300}
        value={comentario}
        onChange={(e) => setComentario(e.target.value)}
        className="focus-ring mb-2 w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 text-base sm:text-sm"
      />
      <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-green px-5 text-sm font-semibold text-green focus-within:outline focus-within:outline-2">
        {enviando ? 'Enviando...' : 'Enviar foto desta refeição'}
        <input type="file" accept="image/*" className="sr-only" disabled={enviando} onChange={enviar} />
      </label>
      <p aria-live="polite" className="mt-1 text-sm text-wine">
        {erro}
      </p>
    </div>
  );
}
