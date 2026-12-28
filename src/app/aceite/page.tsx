import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { signOut } from '@/app/biblioteca/actions';
import { GRUPOS } from '@/lib/biblioteca/regras';
import { aceitarPrivacidadeAction } from './actions';

export const metadata: Metadata = { title: 'Combinados e privacidade | Área +eStratégia' };

export default async function AceitePage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/biblioteca/login');
  const { erro } = await searchParams;

  return (
    <main className="min-h-screen bg-cream px-4 py-8">
      <div className="mx-auto w-full max-w-xl rounded-2xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="mb-2 font-serif text-2xl text-green">Antes de começar</h1>
        <p className="mb-6 text-[15px] leading-relaxed text-ink-soft">
          Leia os combinados do nosso acompanhamento e como seus dados são usados.
        </p>

        {GRUPOS.map((g) => (
          <section key={g.titulo} className="mb-5">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-soft/70">{g.titulo}</h2>
            <div className="divide-y divide-black/10 border-y border-black/10">
              {g.regras.map((r) => (
                <article key={r.titulo} className="py-3">
                  <h3 className="mb-1 font-serif text-base text-green">{r.titulo}</h3>
                  <p className="text-[15px] leading-relaxed text-ink-soft">{r.texto}</p>
                </article>
              ))}
            </div>
          </section>
        ))}

        <p className="mb-5 text-[15px]">
          <Link href="/privacidade" className="font-semibold text-green underline">
            Abrir o aviso de privacidade
          </Link>
        </p>
        <form action={aceitarPrivacidadeAction} className="flex flex-col gap-4">
          <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed text-ink">
            <input type="checkbox" name="concordo" required className="mt-1 h-5 w-5 shrink-0 accent-green" />
            Li os combinados e o aviso de privacidade e concordo com o uso dos meus dados
          </label>
          {erro && <p className="text-sm text-wine">Não foi possível salvar agora. Tente de novo.</p>}
          <button type="submit" className="focus-ring rounded-full bg-green px-6 py-3 text-sm font-bold text-cream">
            Continuar
          </button>
        </form>
        <form action={signOut} className="mt-3 text-center">
          <button type="submit" className="focus-ring min-h-11 text-sm font-semibold text-ink-soft underline">
            Sair
          </button>
        </form>
      </div>
    </main>
  );
}
