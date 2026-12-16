import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/lib/biblioteca/icons';
import { RECIPE_GUIDES } from '@/lib/receitas/data';

export const metadata: Metadata = { title: 'Receitas' };

export default function ReceitasPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <p className="mb-1 font-serif text-sm italic text-wine">Área +eStratégia</p>
      <h1 className="mb-2 font-serif text-2xl text-wine sm:text-3xl">Receitas</h1>
      <p className="mb-6 max-w-[60ch] text-ink-soft">
        Escolha um guia para ver as receitas com ingredientes e modo de preparo.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {RECIPE_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/biblioteca/receitas/${g.slug}`}
            className="focus-ring flex items-start justify-between gap-3 rounded-2xl border border-black/10 bg-white p-5 transition hover:border-green/40"
          >
            <div>
              <h2 className="mb-1 flex items-center gap-2 font-serif text-lg text-green">
                <Icon name="chefHat" size={19} className="text-wine" />
                {g.title}
              </h2>
              <p className="mb-2 text-sm text-ink-soft">{g.description}</p>
              <p className="text-xs font-semibold text-ink-soft/70">
                {g.recipes.length} {g.recipes.length === 1 ? 'receita' : 'receitas'}
              </p>
            </div>
            <Icon name="chevronRight" size={18} className="mt-1 flex-shrink-0 text-ink-soft/60" />
          </Link>
        ))}
      </div>
    </main>
  );
}
