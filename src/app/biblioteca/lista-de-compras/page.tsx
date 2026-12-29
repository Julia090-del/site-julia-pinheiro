import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Icon } from '@/lib/biblioteca/icons';
import { buscarItens, buscarLista, lerItens } from '@/lib/lista';
import Marcar from './Marcar';
import BotaoSuporte from '@/components/biblioteca/BotaoSuporte';

export const metadata: Metadata = { title: 'Lista de compras' };

export default async function ListaDeComprasPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/biblioteca/login');

  // Sempre a lista da própria pessoa logada.
  const [lista, texto] = await Promise.all([buscarLista(user.id), buscarItens(user.id)]);
  const grupos = lerItens(texto);

  return (
    <main className="mx-auto max-w-3xl px-4 py-5 sm:py-8">
      <Link href="/biblioteca" className="botao-voltar mb-3">
        <Icon name="chevronLeft" size={16} />
        Voltar
      </Link>
      <BotaoSuporte />
      <h1 className="mb-2 font-serif text-2xl leading-tight text-wine sm:text-3xl">Lista de compras</h1>

      {!lista && !grupos.length && (
        <p className="text-[15px] leading-relaxed text-ink-soft">Sua lista ainda não está disponível.</p>
      )}
      {grupos.length > 0 && <Marcar chave={`lista-compras:${user.id}`} grupos={grupos} />}
      {lista && (
        <div className="mt-6">
          <p className="mb-2 text-xs text-ink-soft/70">
            PDF enviado em {new Date(lista.enviadaEm).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
          </p>
          <a
            href={lista.url}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring inline-flex min-h-12 items-center rounded-full border border-green px-6 text-base font-semibold text-green"
          >
            Abrir PDF da lista
          </a>
        </div>
      )}
    </main>
  );
}
