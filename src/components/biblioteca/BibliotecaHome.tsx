'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Icon } from '@/lib/biblioteca/icons';
import GuideCard, { type GuideCardData } from './GuideCard';
import { getIndiceBuscaAction } from '@/app/biblioteca/actions';
import { contemTudo, normalizar, type IndiceBusca } from '@/lib/biblioteca/busca';

type Category = { slug: string; name: string; icon: string | null };

type Guide = GuideCardData & { subtitle: string | null; updated_at: string | null };

const QUICK_SHORTCUTS: { label: string; slug: string }[] = [
  { label: 'Vou comer fora', slug: 'guia-de-restaurantes' },
  { label: 'Vou beber', slug: 'guia-de-bebidas-alcoolicas' },
  { label: 'Vou viajar', slug: 'guia-de-viagens' },
  { label: 'Vontade de doce', slug: 'controle-vontade-de-doces' },
  { label: 'Comi demais', slug: 'comi-demais-e-agora' },
  { label: 'Vou ao supermercado', slug: 'estou-no-supermercado' },
  { label: 'Tenho uma festa', slug: 'guia-de-festas-e-eventos' },
];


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
  const [indice, setIndice] = useState<IndiceBusca | null>(null);
  const [carregando, setCarregando] = useState(false);

  function carregarIndice() {
    if (indice || carregando) return;
    setCarregando(true);
    getIndiceBuscaAction()
      .then(setIndice)
      .catch(() => {}) // sem o índice, a busca continua pelos títulos
      .finally(() => setCarregando(false));
  }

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
    const q = search.trim();
    return guides.filter((g) => {
      const matchesCategory = !categoria || g.category_slug === categoria;
      const matchesSearch =
        !q || contemTudo(indice?.guias[g.slug] ?? normalizar(`${g.title} ${g.subtitle ?? ''}`), q);
      return matchesCategory && matchesSearch;
    });
  }, [guides, categoria, search, indice]);

  const receitasEncontradas =
    search.trim() && !categoria ? (indice?.receitas ?? []).filter((r) => contemTudo(r.texto, search)) : [];

  const browsing = !search && !categoria;

  function openCategory(slug: string) {
    setCategoria(slug);
    document.getElementById('categorias')?.scrollIntoView({ behavior: 'smooth' });
  }

  function renderRow(list: Guide[]) {
    return (
      <div className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:gap-4">
        {list.map((g) => (
          <div key={g.id} className="flex w-[144px] flex-shrink-0 snap-start sm:w-[180px]">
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
    <main className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
      {/* Boas-vindas */}
      <div className="mb-8 rounded-2xl bg-green px-5 py-6 text-cream sm:mb-10 sm:px-10 sm:py-9">
        <h1 className="mb-2.5 font-serif text-2xl sm:text-3xl">Olá{firstName ? `, ${firstName}` : ''}!</h1>
        <p className="max-w-[52ch] font-serif text-[15px] leading-relaxed text-cream/90 sm:text-lg">
          Você não precisa ser perfeito(a). Mas precisa ser presente e comprometido com sua mudança.
          Estou com você pra isso!
        </p>
        <p className="mt-3 text-xs text-cream/60">Júlia Pinheiro, sua nutricionista</p>
      </div>

      {/* Acesso rápido */}
      <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-ink-soft/70">
        O que você precisa hoje?
      </p>
      <div className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {QUICK_SHORTCUTS.map((s) => (
          <Link
            key={s.slug}
            href={`/biblioteca/guia/${s.slug}`}
            className="focus-ring flex-shrink-0 rounded-full border border-black/10 px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-wine/40 hover:text-wine"
          >
            {s.label}
          </Link>
        ))}
      </div>

      {/* Análise de refeição + plano alimentar */}
      <div className="mb-8 flex flex-col gap-1 sm:flex-row sm:items-stretch sm:gap-6">
        <div className="flex flex-1 flex-col gap-3">
        <Link
          href="/biblioteca/plano"
          className="focus-ring flex flex-1 items-center gap-4 rounded-2xl bg-green px-5 py-4 text-cream transition hover:opacity-90"
        >
          <Icon name="bookOpen" size={22} />
          <div className="flex-1">
            <p className="font-serif text-base sm:text-lg">Meu plano alimentar</p>
            <p className="text-[13px] text-cream/80">Suas refeições e quantidades</p>
          </div>
          <Icon name="arrowRight" size={18} />
        </Link>
        <Link
          href="/biblioteca/analise-alimentar"
          className="flex flex-1 items-center gap-4 rounded-2xl bg-wine px-5 py-4 text-cream transition hover:bg-wine-deep"
        >
          <Icon name="camera" size={22} />
          <div className="flex-1">
            <p className="font-serif text-base sm:text-lg">Analisar minha refeição</p>
            <p className="text-[13px] text-cream/80">Envie uma foto e tenha uma estimativa</p>
          </div>
          <Icon name="arrowRight" size={18} />
        </Link>
        </div>
        <div className="flex flex-col sm:w-72 sm:justify-center">
          <p className="px-1 pt-2 font-serif text-lg text-green">Ferramentas</p>
          <Link
            href="/biblioteca/substituicoes"
            className="focus-ring flex items-center justify-between gap-3 border-b border-black/10 px-1 py-4 text-sm font-semibold text-ink transition hover:text-wine"
          >
            <span>
              <span className="block">Trocar um alimento</span>
              <span className="block text-xs font-normal text-ink-soft">Não quer o do plano? Veja outras opções</span>
            </span>
            <Icon name="arrowRight" size={16} className="flex-shrink-0 text-wine" />
          </Link>
          <Link
            href="/biblioteca/lista-de-compras"
            className="focus-ring flex items-center justify-between gap-3 border-b border-black/10 px-1 py-4 text-sm font-semibold text-ink transition hover:text-wine"
          >
            <span>
              <span className="block">Lista de compras</span>
              <span className="block text-xs font-normal text-ink-soft">O que comprar no mercado</span>
            </span>
            <Icon name="arrowRight" size={16} className="flex-shrink-0 text-wine" />
          </Link>
          <Link
            href="/cupons"
            className="focus-ring flex items-center justify-between gap-3 border-b border-black/10 px-1 py-4 text-sm font-semibold text-ink transition hover:text-wine"
          >
            <span>
              <span className="block">Cupons de desconto</span>
              <span className="block text-xs font-normal text-ink-soft">Seus códigos das marcas parceiras</span>
            </span>
            <Icon name="arrowRight" size={16} className="flex-shrink-0 text-wine" />
          </Link>
          <Link
            href="/biblioteca/cru-cozido"
            className="focus-ring flex items-center justify-between gap-3 border-b border-black/10 px-1 py-4 text-sm font-semibold text-ink transition hover:text-wine"
          >
            <span>
              <span className="block">Peso cru e cozido</span>
              <span className="block text-xs font-normal text-ink-soft">Quanto pesar antes de preparar</span>
            </span>
            <Icon name="arrowRight" size={16} className="flex-shrink-0 text-wine" />
          </Link>
        </div>
      </div>

      {/* Busca */}
      <div id="conteudos" className="mb-10 scroll-mt-20">
        <div className="relative">
          <Icon
            name="search"
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft/50"
          />
          <input
            type="text"
            value={search}
            onFocus={carregarIndice}
            onChange={(e) => {
              setSearch(e.target.value);
              carregarIndice();
            }}
            placeholder="O que você está procurando?"
            className="focus-ring w-full rounded-full border border-black/10 bg-white py-3 pl-11 pr-4 text-base placeholder:text-ink-soft/50 sm:text-sm"
          />
        </div>
      </div>

      {/* Continue de onde parou */}
      {recentGuides.length > 0 && !search && (
        <section className="mb-10">
          <h2 className="mb-4 font-serif text-lg text-green after:mt-2 after:block after:h-px after:w-8 after:bg-wine sm:text-xl">Continue de onde parou</h2>
          {renderRow(recentGuides)}
        </section>
      )}

      {/* Favoritos */}
      {favoriteGuides.length > 0 && !search && (
        <section id="favoritos" className="mb-10 scroll-mt-20">
          <h2 className="mb-4 font-serif text-lg text-green after:mt-2 after:block after:h-px after:w-8 after:bg-wine sm:text-xl">Meus favoritos</h2>
          {renderRow(favoriteGuides)}
        </section>
      )}

      {/* Destaques */}
      {browsing && (
        <section className="mb-10">
          <h2 className="mb-4 font-serif text-lg text-green after:mt-2 after:block after:h-px after:w-8 after:bg-wine sm:text-xl">Destaques</h2>
          {renderRow(highlights)}
        </section>
      )}

      {/* Categorias */}
      <div id="categorias" className="-mx-4 mb-8 flex scroll-mt-20 gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:flex-wrap">
          <button
            type="button"
            onClick={() => setCategoria('')}
            className={`flex-shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
              !categoria
                ? 'border-wine bg-wine text-cream'
                : 'border-black/10 text-ink-soft hover:border-wine/40'
            }`}
          >
            Todos
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCategoria(c.slug)}
              className={`flex-shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                categoria === c.slug
                  ? 'border-wine bg-wine text-cream'
                  : 'border-black/10 text-ink-soft hover:border-wine/40'
              }`}
            >
              {c.name}
            </button>
          ))}
          {showRecipes && (
            <Link
              href="/biblioteca/receitas"
              className="flex-shrink-0 rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-ink-soft transition hover:border-wine/40"
            >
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
            <section key={c.slug} className="mb-10">
              <div className="flex items-start justify-between gap-3">
                <h2 className="mb-4 font-serif text-lg text-green after:mt-2 after:block after:h-px after:w-8 after:bg-wine sm:text-xl">{c.name}</h2>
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
        receitasEncontradas.length === 0 && (
          <p className="text-ink-soft">{carregando ? 'Procurando...' : 'Nenhum resultado encontrado.'}</p>
        )
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4">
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

      {receitasEncontradas.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-2 font-serif text-lg text-green">Receitas</h2>
          {receitasEncontradas.map((r) => (
            <Link
              key={`${r.guia}/${r.slug}`}
              href={`/biblioteca/receitas/${r.guia}`}
              className="focus-ring flex min-h-12 items-center justify-between gap-3 border-b border-black/10 px-1 py-2 text-sm font-semibold text-ink hover:text-wine"
            >
              {r.titulo}
              <Icon name="arrowRight" size={16} className="flex-shrink-0 text-wine" />
            </Link>
          ))}
        </section>
      )}

      {/* Regras do acompanhamento */}
      <Link
        href="/biblioteca/regras"
        className="focus-ring mt-10 flex items-center justify-between gap-4 border-y border-black/10 px-1 py-4 text-ink transition hover:text-wine"
      >
        <div>
          <p className="font-serif text-base text-green">Regras e combinados</p>
          <p className="text-[13px] text-ink-soft">Como funciona o nosso acompanhamento</p>
        </div>
        <Icon name="arrowRight" size={16} className="flex-shrink-0 text-wine" />
      </Link>
    </main>
  );
}
