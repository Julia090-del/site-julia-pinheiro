'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Icon } from '@/lib/biblioteca/icons';
import GuideCard, { type GuideCardData } from './GuideCard';

type Category = { slug: string; name: string; icon: string | null };

type Guide = GuideCardData & { subtitle: string | null; updated_at: string | null };

const QUICK_SHORTCUTS: { icon: string; label: string; slug: string }[] = [
  { icon: 'utensils', label: 'Vou comer fora', slug: 'guia-de-restaurantes' },
  { icon: 'droplet', label: 'Vou beber', slug: 'guia-de-bebidas-alcoolicas' },
  { icon: 'compass', label: 'Vou viajar', slug: 'guia-de-viagens' },
  { icon: 'heart', label: 'Vontade de doce', slug: 'controle-vontade-de-doces' },
  { icon: 'leaf', label: 'Comi demais', slug: 'comi-demais-e-agora' },
  { icon: 'shoppingBag', label: 'Vou ao supermercado', slug: 'estou-no-supermercado' },
  { icon: 'sparkles', label: 'Tenho uma festa', slug: 'guia-de-festas-e-eventos' },
];

const NUTRIO_URL = 'https://apps.apple.com/app/id6742196335';

export default function BibliotecaHome({
  firstName,
  categories,
  guides,
  favoriteIds,
  recentGuides,
  showRecipes,
}: {
  firstName: string;
  categories: Category[];
  guides: Guide[];
  favoriteIds: string[];
  recentGuides: Guide[];
  showRecipes: boolean;
}) {
  const searchParams = useSearchParams();
  const [categoria, setCategoria] = useState(searchParams.get('categoria') ?? '');
  const [search, setSearch] = useState('');

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const categoryNameBySlug = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.name])),
    [categories]
  );

  const favoriteGuides = useMemo(
    () => guides.filter((g) => favoriteSet.has(g.id)),
    [guides, favoriteSet]
  );

  const highlights = useMemo(() => {
    const recent = guides
      .filter((g) => g.updated_at)
      .sort((a, b) => (b.updated_at! > a.updated_at! ? 1 : -1));
    return [...new Set([...guides.filter((g) => g.is_featured), ...recent])].slice(0, 8);
  }, [guides]);

  const filteredGuides = useMemo(() => {
    const q = search.trim().toLowerCase();
    return guides.filter((g) => {
      const matchesCategory = !categoria || g.category_slug === categoria;
      const matchesSearch =
        !q || g.title.toLowerCase().includes(q) || (g.subtitle ?? '').toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [guides, categoria, search]);

  const browsing = !search && !categoria;

  function openCategory(slug: string) {
    setCategoria(slug);
    document.getElementById('categorias')?.scrollIntoView({ behavior: 'smooth' });
  }

  function renderRow(list: Guide[]) {
    return (
      <div className="-mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 pt-1">
        {list.map((g) => (
          <div key={g.id} className="flex w-[160px] flex-shrink-0 snap-start sm:w-[190px]">
            <GuideCard
              guide={g}
              categoryName={categoryNameBySlug.get(g.category_slug)}
              isFavorite={favoriteSet.has(g.id)}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <main id="conteudos" className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
      {/* Boas-vindas */}
      <div className="mb-8 rounded-3xl bg-green px-5 py-5 text-cream sm:mb-12 shadow-lg shadow-green/20 sm:px-10 sm:py-10">
        <p className="mb-1 font-serif text-sm italic text-cream/70">Área +eStratégia</p>
        <h1 className="mb-2 font-serif text-2xl sm:mb-4 sm:text-4xl">
          Olá{firstName ? `, ${firstName}` : ''}!
        </h1>
        <span aria-hidden className="mb-3 block h-0.5 w-12 rounded-full bg-wine" />
        <p className="max-w-[46ch] font-serif text-base leading-snug sm:text-xl">
          Você não precisa ser perfeito(a). Mas precisa ser presente e comprometido com sua mudança.
          Estou com você pra isso!
        </p>
        <p className="mt-3 text-sm text-cream/70">Júlia Pinheiro, sua nutricionista</p>
      </div>

      {/* Acesso rápido */}
      <p className="mb-3 text-xs font-bold uppercase tracking-wide text-ink-soft/70">
        O que você precisa hoje?
      </p>
      <div className="mb-12 -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
        {QUICK_SHORTCUTS.map((s) => (
          <Link
            key={s.slug}
            href={`/biblioteca/guia/${s.slug}`}
            className="flex flex-shrink-0 items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-wine/30 hover:text-wine"
          >
            <Icon name={s.icon} size={16} className="text-wine" />
            {s.label}
          </Link>
        ))}
      </div>

      {/* Análise de refeição + plano alimentar */}
      <div className="mb-12 flex flex-col gap-4 sm:flex-row">
        <Link
          href="/biblioteca/analise-alimentar"
          className="flex flex-1 items-center gap-4 rounded-2xl border border-wine/15 bg-wine px-5 py-4 text-cream transition hover:bg-wine-deep"
        >
          <Icon name="camera" size={22} />
          <div className="flex-1">
            <p className="font-serif text-lg">Analisar minha refeição</p>
            <p className="text-sm text-cream/80">Envie uma foto e tenha uma estimativa</p>
          </div>
          <Icon name="arrowRight" size={18} />
        </Link>
        <a
          href={NUTRIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-2xl border border-black/10 bg-white px-5 py-4 text-ink transition hover:border-green/30 sm:flex-col sm:items-start sm:justify-center sm:gap-1"
        >
          <Icon name="smartphone" size={20} className="text-green-soft" />
          <span className="font-serif text-sm leading-tight sm:text-base">
            Acessar meu
            <br className="hidden sm:block" /> plano alimentar
          </span>
        </a>
      </div>

      {/* Busca */}
      <div className="mb-12">
        <div className="relative">
          <Icon
            name="search"
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft/50"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="O que você está procurando?"
            className="focus-ring w-full rounded-full border border-black/10 bg-white py-3 pl-11 pr-4 text-sm placeholder:text-ink-soft/50"
          />
        </div>
      </div>

      {/* Continue de onde parou */}
      {recentGuides.length > 0 && !search && (
        <section className="mb-12">
          <h2 className="mb-4 font-serif text-xl text-green after:mt-2 after:block after:h-0.5 after:w-10 after:rounded-full after:bg-wine sm:text-2xl">Continue de onde parou</h2>
          {renderRow(recentGuides)}
        </section>
      )}

      {/* Favoritos */}
      {favoriteGuides.length > 0 && !search && (
        <section id="favoritos" className="mb-12 scroll-mt-20">
          <h2 className="mb-4 font-serif text-xl text-green after:mt-2 after:block after:h-0.5 after:w-10 after:rounded-full after:bg-wine sm:text-2xl">Meus favoritos</h2>
          {renderRow(favoriteGuides)}
        </section>
      )}

      {/* Destaques */}
      {browsing && (
        <section className="mb-12">
          <h2 className="mb-4 font-serif text-xl text-green after:mt-2 after:block after:h-0.5 after:w-10 after:rounded-full after:bg-wine sm:text-2xl">Destaques</h2>
          {renderRow(highlights)}
        </section>
      )}

      {/* Categorias */}
      <div id="categorias" className="mb-8 flex scroll-mt-20 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoria('')}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              !categoria
                ? 'border-wine bg-wine text-cream'
                : 'border-black/10 bg-white text-ink-soft hover:border-wine/40'
            }`}
          >
            Todos
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCategoria(c.slug)}
              className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                categoria === c.slug
                  ? 'border-wine bg-wine text-cream'
                  : 'border-black/10 bg-white text-ink-soft hover:border-wine/40'
              }`}
            >
              {c.icon && <Icon name={c.icon} size={14} />}
              {c.name}
            </button>
          ))}
          {showRecipes && (
            <Link
              href="/biblioteca/receitas"
              className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-ink-soft transition hover:border-wine/40"
            >
              <Icon name="chefHat" size={14} />
              Receitas saudáveis
            </Link>
          )}
      </div>

      {/* Guias: por categoria na tela inicial, em grade ao filtrar ou buscar */}
      {browsing ? (
        categories.map((c) => {
          const list = guides.filter((g) => g.category_slug === c.slug);
          if (list.length === 0) return null;
          return (
            <section key={c.slug} className="mb-12">
              <div className="flex items-start justify-between gap-3">
                <h2 className="mb-4 font-serif text-xl text-green after:mt-2 after:block after:h-0.5 after:w-10 after:rounded-full after:bg-wine sm:text-2xl">{c.name}</h2>
                <button
                  type="button"
                  onClick={() => openCategory(c.slug)}
                  className="focus-ring mt-1 flex-shrink-0 rounded-full text-sm font-semibold text-wine hover:underline"
                >
                  Ver todos ({list.length})
                </button>
              </div>
              {renderRow(list)}
            </section>
          );
        })
      ) : filteredGuides.length === 0 ? (
        <p className="text-ink-soft">Nenhum guia encontrado.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {filteredGuides.map((g) => (
            <GuideCard
              key={g.id}
              guide={g}
              categoryName={categoryNameBySlug.get(g.category_slug)}
              isFavorite={favoriteSet.has(g.id)}
            />
          ))}
        </div>
      )}

      {/* Regras do acompanhamento */}
      <Link
        href="/biblioteca/regras"
        className="mt-10 flex items-center gap-4 rounded-2xl border border-black/10 bg-white px-5 py-4 text-ink transition hover:border-green/30"
      >
        <Icon name="checkCircle" size={22} className="text-green-soft" />
        <div className="flex-1">
          <p className="font-serif text-lg text-green">Regras e combinados</p>
          <p className="text-sm text-ink-soft">Como funciona o nosso acompanhamento</p>
        </div>
        <Icon name="arrowRight" size={18} />
      </Link>
    </main>
  );
}
