'use client';

import { useState } from 'react';
import BuscaAlimento from '@/components/biblioteca/BuscaAlimento';

// Fator de cocção = peso cozido ÷ peso cru (parte que se come).
// Fonte: Bognár, A. "Tables on weight yield of food and retention factors of food constituents",
// BFE-R-02-03, Centro Federal de Pesquisa em Nutrição, Karlsruhe (Alemanha), 2002.
// Só entram alimentos que estão na tabela (ela não traz mandioca nem batata-doce).
const GRUPOS = [
  {
    grupo: 'Arroz, massas e grãos',
    itens: [
      { nome: 'Arroz branco cozido', fator: 2.98 },
      { nome: 'Arroz integral cozido', fator: 2.6 },
      { nome: 'Arroz parboilizado cozido', fator: 2.9 },
      { nome: 'Macarrão sem ovos cozido', fator: 2.1 },
      { nome: 'Macarrão com ovos cozido', fator: 2.6 },
      { nome: 'Macarrão integral com ovos cozido', fator: 2.63 },
      { nome: 'Quinoa cozida', fator: 3.42 },
      { nome: 'Painço cozido', fator: 2.4 },
      { nome: 'Cevada cozida', fator: 2.5 },
      { nome: 'Trigo em grão cozido', fator: 1.78 },
    ],
  },
  {
    grupo: 'Leguminosas',
    itens: [
      { nome: 'Feijão cozido', fator: 2.5 },
      { nome: 'Lentilha cozida', fator: 2.73 },
      { nome: 'Ervilha seca cozida', fator: 2.45 },
    ],
  },
  {
    grupo: 'Carnes',
    itens: [
      { nome: 'Bife mal passado', fator: 0.82 },
      { nome: 'Bife bem passado', fator: 0.73 },
      { nome: 'Carne assada, ao ponto', fator: 0.72 },
      { nome: 'Carne assada, bem passada', fator: 0.62 },
      { nome: 'Carne em cubos refogada', fator: 0.73 },
      { nome: 'Carne cozida (em água ou pressão)', fator: 0.6 },
      { nome: 'Fígado de boi frito', fator: 0.82 },
      { nome: 'Lombo suíno assado, ao ponto', fator: 0.79 },
      { nome: 'Lombo suíno assado, bem passado', fator: 0.72 },
    ],
  },
  {
    grupo: 'Aves, peixes e ovo',
    itens: [
      { nome: 'Filé de frango na frigideira', fator: 0.8 },
      { nome: 'Filé de frango empanado na frigideira', fator: 0.86 },
      { nome: 'Filé de peru na frigideira', fator: 0.74 },
      { nome: 'Filé de peixe cozido', fator: 0.77 },
      { nome: 'Filé de peixe frito', fator: 0.8 },
      { nome: 'Filé de peixe empanado na frigideira', fator: 0.78 },
      { nome: 'Ovo cozido (sem a casca)', fator: 0.9 },
    ],
  },
  {
    grupo: 'Legumes e verduras',
    itens: [
      { nome: 'Abóbora cozida', fator: 0.92 },
      { nome: 'Abobrinha refogada', fator: 0.73 },
      { nome: 'Berinjela refogada', fator: 0.8 },
      { nome: 'Beterraba cozida com casca', fator: 0.83 },
      { nome: 'Brócolis cozido na água', fator: 1.11 },
      { nome: 'Brócolis no vapor', fator: 1.04 },
      { nome: 'Cenoura cozida', fator: 0.94 },
      { nome: 'Cogumelo refogado', fator: 0.82 },
      { nome: 'Couve-de-bruxelas cozida', fator: 1.03 },
      { nome: 'Couve-flor cozida na água', fator: 1 },
      { nome: 'Couve-flor no vapor', fator: 0.95 },
      { nome: 'Ervilha fresca ou congelada cozida', fator: 0.91 },
      { nome: 'Espinafre cozido', fator: 0.95 },
      { nome: 'Espinafre no vapor ou abafado', fator: 0.76 },
      { nome: 'Pimentão refogado', fator: 0.74 },
      { nome: 'Repolho cozido', fator: 0.98 },
      { nome: 'Vagem congelada cozida', fator: 0.93 },
    ],
  },
  {
    grupo: 'Batata',
    itens: [
      { nome: 'Batata inglesa sem casca, cozida', fator: 1 },
      { nome: 'Batata inglesa sem casca, no vapor', fator: 0.98 },
      { nome: 'Batata inglesa com casca, assada', fator: 0.8 },
    ],
  },
];

const ALIMENTOS = GRUPOS.flatMap((g) => g.itens);

const arredondar = (g: number) => (g < 30 ? Math.round(g) : Math.round(g / 5) * 5);

const campo = 'focus-ring w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-base text-ink';
const rotulo = 'mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-ink-soft/70';

export default function Calculadora() {
  const [nome, setNome] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [sentido, setSentido] = useState<'paraCru' | 'paraCozido'>('paraCru');

  const alimento = ALIMENTOS.find((x) => x.nome === nome);
  const gramas = Number(quantidade.replace(',', '.'));
  const valido = gramas > 0 && gramas <= 5000;
  const resultado =
    alimento && valido
      ? arredondar(sentido === 'paraCru' ? gramas / alimento.fator : gramas * alimento.fator)
      : null;

  const opcoes = [
    { valor: 'paraCru', texto: 'Tenho o peso cozido' },
    { valor: 'paraCozido', texto: 'Tenho o peso cru' },
  ] as const;

  return (
    <>
      <div role="group" aria-label="O que você quer calcular" className="mb-5 grid grid-cols-2 gap-2">
        {opcoes.map((o) => (
          <button
            key={o.valor}
            type="button"
            aria-pressed={sentido === o.valor}
            onClick={() => setSentido(o.valor)}
            className={`focus-ring min-h-12 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
              sentido === o.valor ? 'border-green bg-green text-cream' : 'border-black/10 text-ink-soft'
            }`}
          >
            {o.texto}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
        <div>
          <label htmlFor="alimento" className={rotulo}>
            Alimento
          </label>
          <BuscaAlimento
            id="alimento"
            grupos={GRUPOS.map((g) => ({ nome: g.grupo, itens: g.itens.map((x) => x.nome) }))}
            valor={nome}
            aoEscolher={setNome}
          />
        </div>
        <div>
          <label htmlFor="gramas" className={rotulo}>
            {sentido === 'paraCru' ? 'Peso cozido (g)' : 'Peso cru (g)'}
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
        {resultado === null ? (
          <p className="text-sm text-ink-soft">
            {quantidade && !valido
              ? 'Digite a quantidade em gramas, entre 1 e 5000.'
              : 'Escolha o alimento e digite as gramas para ver o resultado.'}
          </p>
        ) : (
          <div className="border-y border-black/10 py-5">
            <p className="text-sm text-ink-soft">
              {sentido === 'paraCru' ? 'Pese cru, antes de preparar:' : 'Depois de pronto, rende:'}
            </p>
            <p className="mt-1 font-serif text-4xl text-wine">≈ {resultado.toLocaleString('pt-BR')} g</p>
            <p className="mt-2 text-xs text-ink-soft/70">Fator de cocção: {alimento!.fator.toLocaleString('pt-BR')}</p>
          </div>
        )}
      </div>
    </>
  );
}
