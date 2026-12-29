import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/lib/biblioteca/icons';
import { getRecipeGuide } from '@/lib/receitas/data';
import BotaoSuporte from '@/components/biblioteca/BotaoSuporte';

export async function generateMetadata({ params }: { params: Promise<{ guia: string }> }): Promise<Metadata> {
  const { guia } = await params;
  const guide = getRecipeGuide(guia);
  return { title: guide ? guide.title : 'Receitas' };
}

export default async function ReceitasGuiaPage({ params }: { params: Promise<{ guia: string }> }) {
  const { guia } = await params;
  const guide = getRecipeGuide(guia);
  if (!guide) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/biblioteca/receitas"
        className="botao-voltar mb-3"
      >
        <Icon name="chevronLeft" size={16} />
        Voltar
      </Link>
      <BotaoSuporte />

      <p className="mb-1 font-serif text-sm italic text-wine">Receitas</p>
      <h1 className="mb-2 font-serif text-2xl text-wine sm:text-3xl">{guide.title}</h1>
      <p className="mb-6 max-w-[60ch] text-ink-soft">{guide.description}</p>

      <div className="flex flex-col gap-4">
        {guide.recipes.map((r) => (
          <details key={r.slug} className="group rounded-2xl border border-black/10 bg-white">
            <summary className="focus-ring flex cursor-pointer list-none items-center justify-between gap-3 p-5">
              <div>
                <h2 className="font-serif text-lg text-green">{r.title}</h2>
                {r.servings && <p className="text-xs text-ink-soft/70">{r.servings}</p>}
              </div>
              <Icon
                name="chevronDown"
                size={18}
                className="flex-shrink-0 text-ink-soft/60 transition group-open:rotate-180"
              />
            </summary>

            <div className="border-t border-black/10 px-5 pb-5 pt-4">
              {r.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.image} alt={r.title} className="mb-4 aspect-video w-full rounded-xl object-cover" />
              )}

              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">Ingredientes</h3>
              <ul className="mb-5 list-disc pl-5 text-sm text-ink">
                {r.ingredients.map((ing, i) => (
                  <li key={i} className="py-0.5">
                    {ing}
                  </li>
                ))}
              </ul>

              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Modo de preparo
              </h3>
              <ol className="list-decimal pl-5 text-sm text-ink">
                {r.steps.map((s, i) => (
                  <li key={i} className="py-1">
                    {s}
                  </li>
                ))}
              </ol>
            </div>
          </details>
        ))}
      </div>

      <div className="mt-8 flex gap-3 rounded-xl border border-green/15 bg-green/5 px-5 py-4 text-sm text-green-deep">
        <Icon name="info" size={18} className="mt-0.5 flex-shrink-0 text-green-soft" />
        <div>
          As receitas são sugestões educativas. Se você tem alergia ou restrição (como lactose ou glúten),
          confira os ingredientes e os rótulos, e ajuste junto à Júlia no acompanhamento.
        </div>
      </div>
    </main>
  );
}
