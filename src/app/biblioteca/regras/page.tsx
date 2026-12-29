import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/lib/biblioteca/icons';
import { GRUPOS } from '@/lib/biblioteca/regras';
import BotaoSuporte from '@/components/biblioteca/BotaoSuporte';

export const metadata: Metadata = { title: 'Regras e combinados' };

export default function RegrasPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/biblioteca"
        className="botao-voltar mb-3"
      >
        <Icon name="chevronLeft" size={16} />
        Voltar
      </Link>
      <BotaoSuporte />
      <p className="mb-1 font-serif text-sm italic text-wine">Área +eStratégia</p>
      <h1 className="mb-2 font-serif text-2xl text-green sm:text-3xl">
        Regras e combinados do nosso acompanhamento
      </h1>
      <p className="mb-8 max-w-[60ch] text-ink-soft">
        Para o acompanhamento funcionar bem, vale ter tudo combinado desde o início.
      </p>

      <div className="space-y-8">
        {GRUPOS.map((g) => (
          <section key={g.titulo}>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-ink-soft/70">
              {g.titulo}
            </h2>
            <div className="divide-y divide-black/10 border-y border-black/10">
              {g.regras.map((r) => (
                <article key={r.titulo} className="py-4">
                  <h3 className="mb-1 font-serif text-base text-green">{r.titulo}</h3>
                  <p className="text-[15px] leading-relaxed text-ink-soft">{r.texto}</p>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-8 rounded-2xl bg-green px-6 py-6 text-cream">
        <p className="font-serif text-lg leading-snug">
          Você não precisa ser perfeito(a). Mas precisa ser presente e comprometido com sua
          mudança. Estou com você pra isso!
        </p>
        <p className="mt-3 text-sm text-cream/80">
          Lembre-se: eu te dou o caminho, mas o seu resultado depende de você!
        </p>
      </div>
    </main>
  );
}
