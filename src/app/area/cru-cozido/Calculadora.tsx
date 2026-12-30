'use client';

import { useState } from 'react';
import BuscaAlimento from '@/components/biblioteca/BuscaAlimento';

// Fator de cocção = peso cozido ÷ peso cru (parte que se come). Fontes:
// UFV = Oliveira, D. F.; Santos, V. S.; Oliveira, T. C. "Guia Prático de Indicadores de Pré-preparo e
//   Preparo dos Alimentos". UFV, Campus Rio Paranaíba, 2023. É a fonte principal.
// Bognár = "Tables on weight yield of food and retention factors of food constituents", BFE-R-02-03,
//   Alemanha, 2002. Só para o que o guia da UFV não traz.
// UNIFAL = "Manual de per capita para o PNAE", UNIFAL-MG, 2023. Só para mandioca e outras raízes.
// Ficaram de fora, do guia da UFV: batata-doce chips (1,94) e proteína de soja (1,07), que parecem
// inconsistentes, e feijão tropeiro (é uma preparação pronta).
const GRUPOS = [
  {
    grupo: 'Arroz, massas e grãos',
    itens: [
      { nome: 'Arroz branco cozido', fator: 2.86, fonte: 'UFV' },
      { nome: 'Arroz integral cozido', fator: 2.39, fonte: 'UFV' },
      { nome: 'Arroz parboilizado cozido', fator: 3.13, fonte: 'UFV' },
      { nome: 'Arroz arbóreo cozido', fator: 2.4, fonte: 'UFV' },
      { nome: 'Macarrão espaguete cozido', fator: 2.44, fonte: 'UFV' },
      { nome: 'Macarrão parafuso cozido', fator: 2.4, fonte: 'UFV' },
      { nome: 'Macarrão penne cozido', fator: 2.7, fonte: 'UFV' },
      { nome: 'Macarrão integral com ovos cozido', fator: 2.63, fonte: 'Bognár' },
      { nome: 'Quinoa cozida', fator: 3.42, fonte: 'Bognár' },
    ],
  },
  {
    grupo: 'Leguminosas',
    itens: [
      { nome: 'Feijão carioca cozido, com caldo', fator: 1.81, fonte: 'UFV' },
      { nome: 'Feijão preto cozido, com caldo', fator: 1.89, fonte: 'UFV' },
      { nome: 'Lentilha cozida', fator: 2.73, fonte: 'Bognár' },
      { nome: 'Ervilha seca cozida', fator: 2.45, fonte: 'Bognár' },
    ],
  },
  {
    grupo: 'Carnes',
    itens: [
      { nome: 'Patinho moído refogado', fator: 0.74, fonte: 'UFV' },
      { nome: 'Bife mal passado', fator: 0.82, fonte: 'Bognár' },
      { nome: 'Bife bem passado', fator: 0.73, fonte: 'Bognár' },
      { nome: 'Carne assada, ao ponto', fator: 0.72, fonte: 'Bognár' },
      { nome: 'Carne assada, bem passada', fator: 0.62, fonte: 'Bognár' },
      { nome: 'Carne em cubos refogada', fator: 0.73, fonte: 'Bognár' },
      { nome: 'Carne cozida (em água ou pressão)', fator: 0.6, fonte: 'Bognár' },
      { nome: 'Fígado de boi frito', fator: 0.82, fonte: 'Bognár' },
      { nome: 'Lombo suíno cozido', fator: 0.9, fonte: 'UFV' },
      { nome: 'Lombo suíno assado, ao ponto', fator: 0.79, fonte: 'Bognár' },
      { nome: 'Lombo suíno assado, bem passado', fator: 0.72, fonte: 'Bognár' },
      { nome: 'Pernil suíno grelhado', fator: 0.72, fonte: 'UFV' },
      { nome: 'Bacon frito', fator: 0.65, fonte: 'UFV' },
      { nome: 'Linguiça calabresa frita', fator: 0.68, fonte: 'UFV' },
    ],
  },
  {
    grupo: 'Aves, peixes e ovo',
    itens: [
      { nome: 'Filé de frango grelhado', fator: 0.82, fonte: 'UFV' },
      { nome: 'Frango (peito) cozido e desfiado', fator: 0.52, fonte: 'UFV' },
      { nome: 'Filé de frango empanado na frigideira', fator: 0.86, fonte: 'Bognár' },
      { nome: 'Filé de peru na frigideira', fator: 0.74, fonte: 'Bognár' },
      { nome: 'Tilápia grelhada', fator: 0.76, fonte: 'UFV' },
      { nome: 'Filé de peixe cozido', fator: 0.77, fonte: 'Bognár' },
      { nome: 'Filé de peixe frito', fator: 0.8, fonte: 'Bognár' },
      { nome: 'Filé de peixe empanado na frigideira', fator: 0.78, fonte: 'Bognár' },
      { nome: 'Ovo cozido', fator: 0.82, fonte: 'UFV' },
      { nome: 'Omelete', fator: 0.8, fonte: 'UFV' },
    ],
  },
  {
    grupo: 'Legumes, verduras e fruta',
    itens: [
      { nome: 'Abóbora cozida', fator: 0.92, fonte: 'Bognár' },
      { nome: 'Abobrinha cozida', fator: 0.85, fonte: 'UFV' },
      { nome: 'Abobrinha grelhada', fator: 0.89, fonte: 'UFV' },
      { nome: 'Abobrinha refogada', fator: 0.73, fonte: 'Bognár' },
      { nome: 'Berinjela cozida', fator: 1.08, fonte: 'UFV' },
      { nome: 'Berinjela refogada', fator: 0.8, fonte: 'Bognár' },
      { nome: 'Beterraba cozida com casca', fator: 0.83, fonte: 'Bognár' },
      { nome: 'Brócolis cozido', fator: 1.25, fonte: 'UFV' },
      { nome: 'Brócolis no vapor', fator: 1.04, fonte: 'Bognár' },
      { nome: 'Cebola grelhada', fator: 0.71, fonte: 'UFV' },
      { nome: 'Cenoura cozida', fator: 0.87, fonte: 'UFV' },
      { nome: 'Chuchu refogado', fator: 0.91, fonte: 'UFV' },
      { nome: 'Cogumelo refogado', fator: 0.82, fonte: 'Bognár' },
      { nome: 'Couve-de-bruxelas cozida', fator: 1.03, fonte: 'Bognár' },
      { nome: 'Couve-flor cozida na água', fator: 1, fonte: 'Bognár' },
      { nome: 'Couve-flor no vapor', fator: 0.95, fonte: 'Bognár' },
      { nome: 'Ervilha fresca ou congelada cozida', fator: 0.91, fonte: 'Bognár' },
      { nome: 'Espinafre cozido', fator: 0.95, fonte: 'Bognár' },
      { nome: 'Espinafre no vapor ou abafado', fator: 0.76, fonte: 'Bognár' },
      { nome: 'Pimentão refogado', fator: 0.7, fonte: 'UFV' },
      { nome: 'Repolho cozido', fator: 1.03, fonte: 'UFV' },
      { nome: 'Tomate em cubos cozido', fator: 0.83, fonte: 'UFV' },
      { nome: 'Vagem congelada cozida', fator: 0.93, fonte: 'Bognár' },
      { nome: 'Maçã cozida sem casca', fator: 0.94, fonte: 'UFV' },
    ],
  },
  {
    grupo: 'Batatas e raízes',
    itens: [
      { nome: 'Mandioca (aipim) cozida', fator: 1.1, fonte: 'UNIFAL' },
      { nome: 'Batata-doce cozida', fator: 0.95, fonte: 'UNIFAL' },
      { nome: 'Mandioquinha cozida', fator: 0.94, fonte: 'UNIFAL' },
      { nome: 'Inhame cozido', fator: 1.02, fonte: 'UNIFAL' },
      { nome: 'Batata inglesa cozida', fator: 0.97, fonte: 'UFV' },
      { nome: 'Batata inglesa assada', fator: 0.89, fonte: 'UFV' },
      { nome: 'Batata inglesa sem casca, no vapor', fator: 0.98, fonte: 'Bognár' },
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
            <p className="mt-2 text-xs text-ink-soft/70">Fator de cocção: {alimento!.fator.toLocaleString('pt-BR')} · Fonte: {alimento!.fonte}</p>
          </div>
        )}
      </div>
    </>
  );
}
