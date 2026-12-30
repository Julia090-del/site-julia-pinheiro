'use client';

import { useEffect, useState, useTransition } from 'react';
import { reduzirFoto } from '@/lib/analise/reduzir-foto';
import { sendMealPhotoAction } from './actions';

const BOTAO =
  'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-green px-5 text-sm font-semibold focus-within:outline focus-within:outline-2';

export default function EnviarFoto({ refeicoes }: { refeicoes: string[] }) {
  const [refeicao, setRefeicao] = useState(refeicoes.length === 1 ? refeicoes[0] : '');
  const [foto, setFoto] = useState<{ arquivo: File; url: string } | null>(null);
  const [comentario, setComentario] = useState('');
  const [erro, setErro] = useState('');
  const [ocupado, startTransition] = useTransition();

  // Libera a memória da prévia quando ela é trocada, apagada ou enviada.
  useEffect(() => {
    if (foto) return () => URL.revokeObjectURL(foto.url);
  }, [foto]);

  function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const original = e.target.files?.[0];
    e.target.value = '';
    if (!original) return;
    setErro('');
    startTransition(async () => {
      const arquivo = await reduzirFoto(original);
      setFoto({ arquivo, url: URL.createObjectURL(arquivo) });
    });
  }

  function enviar() {
    if (!foto) return;
    if (!refeicao) return setErro('Escolha de qual refeição é a foto.');
    setErro('');
    startTransition(async () => {
      try {
        const form = new FormData();
        form.set('foto', foto.arquivo);
        form.set('refeicao', refeicao);
        form.set('comentario', comentario);
        const r = await sendMealPhotoAction(form);
        if (r.error) return setErro(r.error);
        setFoto(null);
        setComentario('');
        setRefeicao(refeicoes.length === 1 ? refeicoes[0] : '');
      } catch {
        setErro('Não foi possível enviar a foto agora. Tente de novo.');
      }
    });
  }

  return (
    <div className="mt-3">
      {foto ? (
        <div className="rounded-2xl border border-black/10 bg-white p-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- prévia local, ainda não enviada */}
          <img src={foto.url} alt="Foto escolhida" className="max-h-80 w-full rounded-xl object-contain" />
          <select
            aria-label="Refeição da foto"
            value={refeicao}
            onChange={(e) => {
              setRefeicao(e.target.value);
              setErro('');
            }}
            className="focus-ring mt-3 w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 text-base sm:text-sm"
          >
            <option value="" disabled>
              Qual refeição?
            </option>
            {refeicoes.map((nome) => (
              <option key={nome}>{nome}</option>
            ))}
          </select>
          <input
            aria-label="Comentário sobre a foto (opcional)"
            placeholder="Comentário (opcional)"
            maxLength={300}
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            className="focus-ring mt-3 w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 text-base sm:text-sm"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={enviar} disabled={ocupado} className={`${BOTAO} bg-green text-cream`}>
              {ocupado ? 'Enviando...' : 'Enviar foto'}
            </button>
            <button
              type="button"
              onClick={() => {
                setFoto(null);
                setErro('');
              }}
              disabled={ocupado}
              className="focus-ring inline-flex min-h-11 items-center px-3 text-sm font-semibold text-wine underline"
            >
              Apagar
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <label className={`${BOTAO} text-green`}>
            {ocupado ? 'Abrindo...' : 'Tirar foto'}
            <input type="file" accept="image/*" capture="environment" className="sr-only" disabled={ocupado} onChange={escolher} />
          </label>
          <label className={`${BOTAO} text-green`}>
            Escolher da galeria
            <input type="file" accept="image/*" className="sr-only" disabled={ocupado} onChange={escolher} />
          </label>
        </div>
      )}
      <p aria-live="polite" className="mt-1 text-sm text-wine">
        {erro}
      </p>
    </div>
  );
}
