'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { Icon } from '@/lib/biblioteca/icons';
import { toggleFavoriteAction } from '@/app/biblioteca/actions';

export type GuideCardData = {
  id: string;
  slug: string;
  title: string;
  image: string | null;
  category_slug: string;
  read_minutes: number | null;
  is_new?: boolean;
  is_featured?: boolean;
};

export default function GuideCard({
  guide,
  categoryName,
  isFavorite = false,
}: {
  guide: GuideCardData;
  categoryName?: string;
  isFavorite?: boolean;
}) {
  const [favorite, setFavorite] = useState(isFavorite);
  const [isPending, startTransition] = useTransition();

  function handleToggleFavorite(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const next = !favorite;
    setFavorite(next);
    startTransition(async () => {
      const res = await toggleFavoriteAction(guide.id, next);
      if (res?.error) setFavorite(!next);
    });
  }

  const kicker = [categoryName, guide.is_new && 'Novo', guide.is_featured && 'Destaque']
    .filter(Boolean)
    .join(' · ');

  return (
    <Link href={`/biblioteca/guia/${guide.slug}`} className="focus-ring group relative block w-full flex-shrink-0">
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-wine/10">
        {guide.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={guide.image} alt="" className="h-full w-full object-cover transition group-active:opacity-85" />
        )}
        <button
          type="button"
          onClick={handleToggleFavorite}
          disabled={isPending}
          aria-label={favorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          className="focus-ring absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-cream/90 text-wine transition hover:bg-cream"
        >
          <Icon name="heart" size={15} className={favorite ? 'fill-current' : ''} />
        </button>
      </div>
      <div className="pt-2.5">
        {kicker && (
          <p className="mb-1 text-[10px] font-bold uppercase leading-snug tracking-wider text-wine">{kicker}</p>
        )}
        <h3 className="font-serif text-[15px] leading-snug text-ink transition group-hover:text-wine">
          {guide.title}
        </h3>
        {guide.read_minutes && <p className="mt-1 text-xs text-ink-soft/70">{guide.read_minutes} min</p>}
      </div>
    </Link>
  );
}
