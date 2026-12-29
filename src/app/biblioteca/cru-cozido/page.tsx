import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/lib/biblioteca/icons';
import Calculadora from './Calculadora';
import BotaoSuporte from '@/components/biblioteca/BotaoSuporte';

export const metadata: Metadata = { title: 'Cru e cozido' };

export default function CruCozidoPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-5 sm:py-8">
      <Link
        href="/biblioteca"
        className="botao-voltar mb-3"
      >
        <Icon name="chevronLeft" size={16} />
        Voltar
      </Link>
      <BotaoSuporte />
      <h1 className="mb-2 font-serif text-2xl leading-tight text-wine sm:text-3xl">Calculadora cru e cozido</h1>
      <p className="mb-6 max-w-[60ch] text-[15px] leading-relaxed text-ink-soft">
        Descubra quanto pesar cru, ou quanto o alimento rende depois de pronto.
      </p>

      <Calculadora />

      <p className="mt-10 border-t border-black/10 pt-4 text-[13px] leading-relaxed text-ink-soft">
        Fatores de cocção: Guia Prático de Indicadores de Pré-preparo e Preparo dos Alimentos (UFV, 2023). Para o que
        ele não traz, o manual da UNIFAL (2023) e a tabela de Bognár (Alemanha, 2002). São médias: o resultado varia com a quantidade de água, o
        tempo, o ponto e o corte.
      </p>
    </main>
  );
}
