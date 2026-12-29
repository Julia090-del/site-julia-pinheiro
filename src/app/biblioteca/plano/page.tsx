import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Icon } from '@/lib/biblioteca/icons';
import { GRUPOS } from '@/lib/biblioteca/substituicoes';
import type { Plano } from '@/lib/plano';
import { createAdminClient } from '@/lib/supabase/admin';
import { BUCKET_FOTOS, horaBR, inicioDeHoje } from '@/lib/fotos';
import EnviarFoto from './EnviarFoto';
import FotoEnviada from './FotoEnviada';
import BotaoSuporte from '@/components/biblioteca/BotaoSuporte';

export const metadata: Metadata = { title: 'Meu plano alimentar' };

const NUTRIO_URL = 'https://apps.apple.com/app/id6742196335';
const CALCULAVEIS = new Set(GRUPOS.flatMap((g) => g.alimentos.map((a) => a.nome)));
// Nomes que vêm do PDF do Nutrio escritos de outro jeito na calculadora.
const APELIDOS: Record<string, string> = { 'Queijo muçarela/mussarela': 'Queijo muçarela' };
const naCalculadora = (nome: string) => APELIDOS[nome] ?? nome;

export default async function PlanoPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/biblioteca/login');

  const { data } = await supabase
    .from('meal_plans')
    .select('data, updated_at')
    .eq('patient_id', user.id)
    .eq('released', true)
    .maybeSingle();
  const plano = (data?.data as Plano) ?? null;

  // Se a tabela de fotos ainda não existir, o botão de foto não aparece.
  const { data: fotos, error: semFotos } = await supabase
    .from('meal_photos')
    .select('id, meal, path, created_at')
    .eq('patient_id', user.id)
    .gte('created_at', inicioDeHoje())
    .order('created_at');

  // Links temporários para a pessoa ver as próprias fotos de hoje (o espaço é privado).
  const links = new Map<string, string>();
  if (fotos?.length) {
    const { data: assinados } = await createAdminClient()
      .storage.from(BUCKET_FOTOS)
      .createSignedUrls(fotos.map((f) => f.path), 3600);
    assinados?.forEach((a) => a.path && a.signedUrl && links.set(a.path, a.signedUrl));
  }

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
      <h1 className="mb-2 font-serif text-2xl leading-tight text-wine sm:text-3xl">Meu plano alimentar</h1>

      {!plano ? (
        <>
          <p className="mb-4 text-[15px] leading-relaxed text-ink-soft">Seu plano ainda não está disponível aqui.</p>
          <a
            href={NUTRIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-wine underline"
          >
            Abrir o aplicativo Nutrio
          </a>
        </>
      ) : (
        <>
          <p className="mb-6 text-xs text-ink-soft/70">
            Atualizado em {new Date(data!.updated_at).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
          </p>

          <Link
            href="/biblioteca/lista-de-compras"
            className="focus-ring mb-5 inline-flex min-h-11 items-center text-sm font-semibold text-wine underline"
          >
            Ver lista de compras
          </Link>

          {plano.refeicoes.map((r, n) => (
            <section key={n} className="mb-8">
              <h2 className="flex items-baseline justify-between gap-3 border-b border-wine/30 pb-2 font-serif text-lg text-green">
                {r.nome}
                {r.horario && <span className="font-sans text-xs text-ink-soft">{r.horario}</span>}
              </h2>
              <ul className="divide-y divide-black/10">
                {r.itens.map((i, k) => (
                  <li key={k} className="flex items-start justify-between gap-4 py-3">
                    <div>
                      <p className="text-[15px] leading-snug text-ink">{i.alimento}</p>
                      {i.gramas && CALCULAVEIS.has(naCalculadora(i.alimento)) && (
                        <Link
                          href={{ pathname: '/biblioteca/substituicoes', query: { alimento: naCalculadora(i.alimento), g: i.gramas } }}
                          className="focus-ring inline-flex min-h-9 items-center text-xs font-semibold text-wine underline"
                        >
                          Trocar
                        </Link>
                      )}
                    </div>
                    <div className="max-w-[45%] flex-shrink-0 text-right">
                      {i.gramas && <p className="font-serif text-base text-ink">{i.gramas.toLocaleString('pt-BR')} g</p>}
                      {i.medida && <p className="text-xs text-ink-soft">{i.medida}</p>}
                    </div>
                  </li>
                ))}
              </ul>
              {r.observacao && (
                <p className="mt-2 whitespace-pre-line border-l-2 border-wine pl-3 text-sm text-ink-soft">
                  {r.observacao}
                </p>
              )}
              {!semFotos && (
                <>
                  {fotos
                    ?.filter((f) => f.meal === r.nome)
                    .map((f) => (
                      <p key={f.id} className="mt-2 text-sm font-semibold text-green">
                        Foto enviada hoje às {horaBR(f.created_at)}
                      </p>
                    ))}
                </>
              )}
            </section>
          ))}

          {!semFotos && (
            <section className="mt-2 border-t border-wine/30 pt-5 [&:not(:last-child)]:mb-8">
              <h2 className="font-serif text-lg text-green">Foto da refeição</h2>
              <EnviarFoto refeicoes={[...new Set(plano.refeicoes.map((r) => r.nome))]} />
              {fotos?.map((f) => (
                <FotoEnviada
                  key={f.id}
                  id={f.id}
                  refeicao={f.meal}
                  url={links.get(f.path)}
                  hora={horaBR(f.created_at)}
                />
              ))}
            </section>
          )}

          {plano.orientacoes && (
            <section className="border-t border-black/10 pt-5">
              <h2 className="mb-2 font-serif text-lg text-green">Orientações gerais</h2>
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">{plano.orientacoes}</p>
            </section>
          )}
        </>
      )}
    </main>
  );
}
