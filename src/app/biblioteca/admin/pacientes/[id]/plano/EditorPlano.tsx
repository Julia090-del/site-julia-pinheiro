'use client';

import { useState, useTransition } from 'react';
import { readPlanPdfAction, savePlanAction } from '../../../../actions';
import { GRUPOS } from '@/lib/biblioteca/substituicoes';
import type { Plano } from '@/lib/plano';

type Linha = { id: number; alimento: string; gramas: string; medida: string };
type Bloco = { id: number; nome: string; horario: string; observacao: string; itens: Linha[] };

let contador = 0;
const novoId = () => ++contador;
const novaLinha = (): Linha => ({ id: novoId(), alimento: '', gramas: '', medida: '' });
const novoBloco = (nome = ''): Bloco => ({ id: novoId(), nome, horario: '', observacao: '', itens: [novaLinha()] });

function inicial(plano: Plano | null): Bloco[] {
  if (!plano?.refeicoes.length) return ['Café da manhã', 'Almoço', 'Lanche da tarde', 'Jantar'].map(novoBloco);
  return plano.refeicoes.map((r) => ({
    id: novoId(),
    nome: r.nome,
    horario: r.horario,
    observacao: r.observacao,
    itens: r.itens.length
      ? r.itens.map((i) => ({ id: novoId(), alimento: i.alimento, gramas: i.gramas?.toString() ?? '', medida: i.medida }))
      : [novaLinha()],
  }));
}

const campo = 'focus-ring w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 text-base sm:text-sm';

export default function EditorPlano({
  patientId,
  plano,
  liberado,
}: {
  patientId: string;
  plano: Plano | null;
  liberado: boolean;
}) {
  const [blocos, setBlocos] = useState<Bloco[]>(() => inicial(plano));
  const [orientacoes, setOrientacoes] = useState(plano?.orientacoes ?? '');
  const [visivel, setVisivel] = useState(liberado);
  const [aviso, setAviso] = useState<{ erro: boolean; texto: string } | null>(null);
  const [salvando, startTransition] = useTransition();

  const [lendo, startLeitura] = useTransition();

  // Preenche a tela com o que a IA leu. Nada é salvo até a nutricionista conferir e salvar.
  function lerPdf(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    const preenchido = blocos.some((b) => b.observacao || b.itens.some((l) => l.alimento));
    if (preenchido && !window.confirm('Substituir o que está na tela pelo conteúdo do PDF?')) return;
    setAviso(null);
    const form = new FormData();
    form.set('pdf', arquivo);
    startLeitura(async () => {
      const r = await readPlanPdfAction(form);
      if (!r.plan) return setAviso({ erro: true, texto: r.error });
      setBlocos(inicial(r.plan));
      setOrientacoes(r.plan.orientacoes);
      setAviso({ erro: false, texto: 'PDF lido. Confira cada quantidade antes de liberar; ainda não foi salvo.' });
    });
  }

  const mudarBloco = (id: number, dados: Partial<Bloco>) => {
    setAviso(null);
    setBlocos((atual) => atual.map((b) => (b.id === id ? { ...b, ...dados } : b)));
  };
  const mudarLinha = (bloco: Bloco, id: number, dados: Partial<Linha>) =>
    mudarBloco(bloco.id, { itens: bloco.itens.map((l) => (l.id === id ? { ...l, ...dados } : l)) });

  function salvar(liberar: boolean) {
    setAviso(null);
    const dados = {
      orientacoes,
      refeicoes: blocos.map((b) => ({
        nome: b.nome,
        horario: b.horario,
        observacao: b.observacao,
        itens: b.itens.map((l) => ({
          alimento: l.alimento,
          gramas: Number(l.gramas.replace(',', '.')) || null,
          medida: l.medida,
        })),
      })),
    };
    startTransition(async () => {
      const r = await savePlanAction(patientId, dados, liberar);
      if (r.error) return setAviso({ erro: true, texto: r.error });
      setVisivel(liberar);
      setAviso({
        erro: false,
        texto: liberar ? 'Plano salvo. A paciente já consegue ver.' : 'Rascunho salvo. A paciente não vê.',
      });
    });
  }

  return (
    <div>
      <datalist id="alimentos-do-plano">
        {GRUPOS.flatMap((g) => g.alimentos).map((a) => (
          <option key={a.nome} value={a.nome} />
        ))}
      </datalist>

      <p className="mb-5 text-sm text-ink-soft">
        Situação: <strong className="text-ink">{visivel ? 'liberado para a paciente' : 'não liberado'}</strong>
      </p>

      <div className="mb-5 rounded-2xl border border-black/10 bg-white p-4">
        <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-wine px-5 text-sm font-semibold text-cream focus-within:outline focus-within:outline-2">
          {lendo ? 'Lendo o PDF...' : 'Enviar PDF do Nutrio'}
          <input type="file" accept="application/pdf" className="sr-only" disabled={lendo || salvando} onChange={lerPdf} />
        </label>
        <p className="mt-2 text-xs text-ink-soft">
          A inteligência artificial preenche as refeições para você conferir. O arquivo é enviado à Anthropic para
          leitura e não fica guardado no site.
        </p>
        <p aria-live="polite" className={`mt-2 text-sm ${aviso?.erro ? 'text-wine' : 'text-green'}`}>
          {aviso?.texto}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {blocos.map((b) => (
          <section key={b.id} className="rounded-2xl border border-black/10 bg-white p-4 sm:p-5">
            <div className="mb-3 grid grid-cols-[minmax(0,1fr)_6rem] gap-2">
              <input
                aria-label="Nome da refeição"
                placeholder="Refeição"
                value={b.nome}
                onChange={(e) => mudarBloco(b.id, { nome: e.target.value })}
                className={`${campo} font-semibold`}
              />
              <input
                aria-label="Horário"
                placeholder="Horário"
                value={b.horario}
                onChange={(e) => mudarBloco(b.id, { horario: e.target.value })}
                className={campo}
              />
            </div>

            {b.itens.map((l) => (
              <div
                key={l.id}
                className="mb-2 grid grid-cols-[minmax(0,1fr)_5rem_2.75rem] gap-2 border-b border-black/5 pb-2 sm:grid-cols-[minmax(0,1fr)_5rem_10rem_2.75rem]"
              >
                <input
                  aria-label="Alimento"
                  placeholder="Alimento"
                  list="alimentos-do-plano"
                  value={l.alimento}
                  onChange={(e) => mudarLinha(b, l.id, { alimento: e.target.value })}
                  className={campo}
                />
                <input
                  aria-label="Gramas"
                  placeholder="g"
                  inputMode="decimal"
                  value={l.gramas}
                  onChange={(e) => mudarLinha(b, l.id, { gramas: e.target.value })}
                  className={campo}
                />
                <input
                  aria-label="Medida caseira"
                  placeholder="Medida (ex.: 2 colheres)"
                  value={l.medida}
                  onChange={(e) => mudarLinha(b, l.id, { medida: e.target.value })}
                  className={`${campo} order-last col-span-3 sm:order-none sm:col-span-1`}
                />
                <button
                  type="button"
                  aria-label="Remover alimento"
                  onClick={() => mudarBloco(b.id, { itens: b.itens.filter((x) => x.id !== l.id) })}
                  className="focus-ring rounded-lg text-xl text-wine"
                >
                  ×
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() => mudarBloco(b.id, { itens: [...b.itens, novaLinha()] })}
              className="focus-ring min-h-11 text-sm font-semibold text-green-soft"
            >
              + Alimento
            </button>

            <textarea
              aria-label="Observação da refeição"
              placeholder="Observação desta refeição (opções, preparo...)"
              rows={2}
              value={b.observacao}
              onChange={(e) => mudarBloco(b.id, { observacao: e.target.value })}
              className={`${campo} mt-1`}
            />

            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Remover a refeição "${b.nome || 'sem nome'}"?`))
                  setBlocos((atual) => atual.filter((x) => x.id !== b.id));
              }}
              className="focus-ring mt-1 min-h-11 text-xs font-semibold text-wine"
            >
              Remover refeição
            </button>
          </section>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setBlocos((atual) => [...atual, novoBloco()])}
        className="focus-ring mt-3 min-h-11 text-sm font-semibold text-green-soft"
      >
        + Refeição
      </button>

      <textarea
        aria-label="Orientações gerais"
        placeholder="Orientações gerais do plano (água, suplementos, combinados...)"
        rows={4}
        value={orientacoes}
        onChange={(e) => {
          setAviso(null);
          setOrientacoes(e.target.value);
        }}
        className={`${campo} mt-4`}
      />

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          disabled={salvando || lendo}
          onClick={() => salvar(true)}
          className="focus-ring min-h-12 rounded-full bg-green px-6 text-sm font-semibold text-cream disabled:opacity-60"
        >
          {salvando ? 'Salvando...' : 'Salvar e liberar para a paciente'}
        </button>
        <button
          type="button"
          disabled={salvando || lendo}
          onClick={() => salvar(false)}
          className="focus-ring min-h-12 rounded-full border border-black/15 px-6 text-sm font-semibold text-ink-soft disabled:opacity-60"
        >
          {visivel ? 'Salvar e esconder da paciente' : 'Salvar rascunho'}
        </button>
      </div>

      <p aria-live="polite" className={`mt-3 text-sm ${aviso?.erro ? 'text-wine' : 'text-green'}`}>
        {aviso?.texto}
      </p>
    </div>
  );
}
