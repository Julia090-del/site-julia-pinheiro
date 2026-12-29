import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/lib/biblioteca/icons';
import Calculadora from './Calculadora';
import BotaoSuporte from '@/components/biblioteca/BotaoSuporte';

export const metadata: Metadata = { title: 'Substituições' };

// Vindo do plano alimentar, o endereço já traz o alimento e as gramas.
export default async function SubstituicoesPage({
  searchParams,
}: {
  searchParams: Promise<{ alimento?: string; g?: string }>;
}) {
  const { alimento, g } = await searchParams;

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
      <h1 className="mb-2 font-serif text-2xl leading-tight text-wine sm:text-3xl">Calculadora de substituições</h1>
      <p className="mb-6 max-w-[60ch] text-[15px] leading-relaxed text-ink-soft">
        Não tem ou não quer um alimento do seu plano? Veja quanto comer de outro do mesmo grupo.
      </p>

      <Calculadora alimentoInicial={alimento} gramasIniciais={g} />

      <p className="mt-10 border-t border-black/10 pt-4 text-[13px] leading-relaxed text-ink-soft">
        Fontes: tabela TACO (UNICAMP) e USDA. Os valores são estimativas, calculadas pelas calorias, e variam com o preparo e a marca. Troque apenas o
        alimento que já está no seu plano e respeite suas alergias e restrições. Na dúvida, fale com a Júlia.
      </p>
    </main>
  );
}
