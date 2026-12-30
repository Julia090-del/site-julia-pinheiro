'use client';

import { useState } from 'react';
import BuscaAlimento from '@/components/biblioteca/BuscaAlimento';
import { GRUPOS, type Alimento } from '@/lib/biblioteca/substituicoes';

const numero = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 0 });

// Arredonda para uma quantidade fácil de pesar: de 1 em 1 g quando é pouco, de 5 em 5 g no resto.
const arredondar = (g: number) => (g < 30 ? Math.max(1, Math.round(g)) : Math.round(g / 5) * 5);

const MACROS = [
  ['Proteína', 'proteina'],
  ['Carboidrato', 'carbo'],
  ['Gordura', 'gordura'],
] as const;

// Gramas de cada macro na porção, já arredondadas (a diferença é feita com os mesmos números que aparecem).
const porcao = (alimento: Alimento, gramas: number) => MACROS.map(([, k]) => Math.round((alimento[k] * gramas) / 100));

const diferenca = (d: number) => (d === 0 ? 'igual' : `${numero(Math.abs(d))} g a ${d > 0 ? 'mais' : 'menos'}`);

function medida(alimento: Alimento, gramas: number) {
  if (!alimento.unidade) return null;
  const q = Math.round((gramas / alimento.unidade.gramas) * 2) / 2;
  if (q === 0) return null;
  return `cerca de ${q.toLocaleString('pt-BR')} ${q <= 1 ? alimento.unidade.nome : alimento.unidade.plural}`;
}

const campo = 'focus-ring w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-base text-ink';
const rotulo = 'mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-ink-soft/70';

export default function Calculadora({
  alimentoInicial = '',
  gramasIniciais = '',
}: {
  alimentoInicial?: string;
  gramasIniciais?: string;
}) {
  const [nome, setNome] = useState(() =>
    GRUPOS.some((g) => g.alimentos.some((x) => x.nome === alimentoInicial)) ? alimentoInicial : ''
  );
  const [quantidade, setQuantidade] = useState(gramasIniciais);

  const grupo = GRUPOS.find((g) => g.alimentos.some((x) => x.nome === nome));
  const origem = grupo?.alimentos.find((x) => x.nome === nome);
  const gramas = Number(quantidade.replace(',', '.'));
  const valido = Boolean(origem) && gramas > 0 && gramas <= 2000;
  const kcal = valido ? (origem!.kcal * gramas) / 100 : 0;
  const base = valido ? porcao(origem!, gramas) : [0, 0, 0];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
        <div>
          <label htmlFor="alimento" className={rotulo}>
            Alimento do seu plano
          </label>
          <BuscaAlimento
            id="alimento"
            grupos={GRUPOS.map((g) => ({ nome: g.nome, itens: g.alimentos.map((x) => x.nome) }))}
            valor={nome}
            aoEscolher={setNome}
          />
        </div>
        <div>
          <label htmlFor="gramas" className={rotulo}>
            Quantidade (g)
          </label>
          <input
            id="gramas"
            inputMode="decimal"
            value={quantidade}
            onChange={(e) => setQuantidade(e.target.value)}
            placeholder="Ex.: 100"
            className={campo}
          />
        </div>
      </div>

      <div aria-live="polite" className="mt-8">
        {!valido ? (
          <p className="text-sm text-ink-soft">
            {quantidade && !(gramas > 0 && gramas <= 2000)
              ? 'Digite a quantidade em gramas, entre 1 e 2000.'
              : 'Escolha o alimento e digite as gramas para ver as trocas.'}
          </p>
        ) : (
          <>
            <p className="mb-3 text-[15px] leading-relaxed text-ink-soft">
              No lugar de <strong className="text-ink">{numero(gramas)} g de {origem!.nome.toLowerCase()}</strong> (cerca
              de {numero(kcal)} kcal), você pode comer <strong className="text-ink">uma</strong> destas opções:
            </p>
            <p className="mb-4 border-l-2 border-wine pl-3 text-sm text-ink-soft">
              Essa porção tem: {MACROS.map(([rotuloMacro], i) => `${rotuloMacro} ${numero(base[i])} g`).join(' · ')}. Em cada
              opção aparece quanto muda em relação a ela.
            </p>
            <ul className="divide-y divide-black/10 border-y border-black/10">
              {grupo!.alimentos
                .filter((x) => x.nome !== origem!.nome)
                .map((x) => {
                  const g = arredondar((kcal / x.kcal) * 100);
                  return (
                    <li key={x.nome} className="flex items-start justify-between gap-4 py-3.5">
                      <div>
                        <p className="text-[15px] font-semibold leading-snug text-ink">{x.nome}</p>
                        <ul className="mt-1 text-xs leading-relaxed text-ink-soft">
                          {porcao(x, g).map((valor, i) => (
                            <li key={MACROS[i][1]}>
                              {MACROS[i][0]} {numero(valor)} g{' '}
                              <span className={valor === base[i] ? '' : 'font-semibold text-wine'}>
                                ({diferenca(valor - base[i])})
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex-shrink-0 text-right">
                        <p className="font-serif text-lg leading-snug text-wine">{numero(g)} g</p>
                        {medida(x, g) && <p className="text-xs text-ink-soft/70">{medida(x, g)}</p>}
                      </div>
                    </li>
                  );
                })}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
