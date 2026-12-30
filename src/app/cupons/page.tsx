import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/lib/biblioteca/icons';
import { createClient } from '@/lib/supabase/server';
import CopiarCupom from '@/components/biblioteca/CopiarCupom';
import { CUPONS } from '@/lib/cupons';

const botaoLink =
  'focus-ring flex min-h-11 flex-1 items-center justify-center rounded-full border border-green/30 px-4 text-sm font-semibold text-green-deep transition hover:bg-cream';

// Página aberta, sem senha, para o link poder ser mandado pelo WhatsApp.
export const metadata: Metadata = {
  title: { absolute: 'Cupons | Área +eStratégia' },
  description: 'Cupons de desconto da nutricionista Júlia Pinheiro.',
  robots: { index: false, follow: false },
};

export default async function CuponsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className={`mx-auto max-w-lg px-4 py-8 ${user ? 'pt-16' : ''}`}>
      {user && (
        <Link href="/biblioteca" className="botao-voltar mb-3">
          <Icon name="chevronLeft" size={16} />
          Voltar
        </Link>
      )}
      <p className="mb-1 font-serif text-sm italic text-wine">Júlia Pinheiro, sua nutricionista</p>
      <h1 className="mb-4 font-serif text-2xl text-wine sm:text-3xl">Cupons de desconto</h1>
    <ul className="flex flex-col gap-3">
      {CUPONS.map((c) => (
        <li key={c.marca} className="rounded-2xl border border-black/10 bg-white p-4">
          <h2 className="font-serif text-lg text-green">{c.marca}</h2>
          <p className="my-2 select-all break-all rounded-lg border border-dashed border-wine/40 bg-cream/60 px-3 py-2 text-center font-bold tracking-wide text-wine">
            {c.codigo}
          </p>
          <div className="flex gap-2">
            <CopiarCupom texto={c.codigo} rotulo="Copiar cupom" />
            <a href={c.link} target="_blank" rel="noopener noreferrer" className={botaoLink}>
              {c.botao}
            </a>
          </div>
        </li>
      ))}
    </ul>
    </main>
  );
}
