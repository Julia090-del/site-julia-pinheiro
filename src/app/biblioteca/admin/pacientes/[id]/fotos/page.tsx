import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { BUCKET_FOTOS, diaBR, horaBR } from '@/lib/fotos';

type Foto = { id: string; meal: string; note: string; path: string; created_at: string };

export default async function FotosDaPacientePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  // Além do layout: os links das imagens usam a chave secreta, então confere aqui também.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: viewer } = await supabase.from('profiles').select('role').eq('id', user?.id ?? '').single();
  if (viewer?.role !== 'admin') redirect('/biblioteca');

  const { data: patient } = await supabase.from('profiles').select('id, full_name').eq('id', id).single();
  if (!patient) notFound();

  const { data, error } = await supabase
    .from('meal_photos')
    .select('id, meal, note, path, created_at')
    .eq('patient_id', id)
    .order('created_at', { ascending: false })
    .limit(100);
  const fotos = (data ?? []) as Foto[];

  const links = new Map<string, string>();
  if (fotos.length) {
    const { data: assinados } = await createAdminClient()
      .storage.from(BUCKET_FOTOS)
      .createSignedUrls(fotos.map((f) => f.path), 3600);
    assinados?.forEach((a) => a.path && a.signedUrl && links.set(a.path, a.signedUrl));
  }

  const dias = new Map<string, Foto[]>();
  for (const f of fotos) dias.set(diaBR(f.created_at), [...(dias.get(diaBR(f.created_at)) ?? []), f]);

  return (
    <div>
      <Link href={`/biblioteca/admin/pacientes/${id}`} className="text-sm font-semibold text-green-deep hover:underline">
        ← {patient.full_name || 'Paciente'}
      </Link>
      <h1 className="mb-1 mt-3 font-serif text-2xl text-green">Fotos das refeições</h1>
      <p className="mb-6 text-sm text-ink-soft">Data e horário em que cada foto foi enviada (horário de Brasília).</p>

      {error ? (
        <p className="rounded-xl border border-wine/20 bg-wine/5 px-5 py-4 text-sm text-wine-deep">
          Falta preparar o banco: rode o arquivo <code>supabase/2026-12-27-meal-photos.sql</code> no Supabase (SQL
          Editor).
        </p>
      ) : fotos.length === 0 ? (
        <p className="text-ink-soft">Nenhuma foto enviada ainda.</p>
      ) : (
        [...dias].map(([dia, lista]) => (
          <section key={dia} className="mb-8">
            <h2 className="mb-3 border-b border-wine/30 pb-2 font-serif text-lg text-green">{dia}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {lista.map((f) => (
                <figure key={f.id} className="rounded-2xl border border-black/10 bg-white p-3">
                  {links.has(f.path) && (
                    <a href={links.get(f.path)} target="_blank" rel="noopener noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element -- link temporário e privado */}
                      <img
                        src={links.get(f.path)}
                        alt={`${f.meal}, ${horaBR(f.created_at)}`}
                        loading="lazy"
                        className="aspect-square w-full rounded-xl object-cover"
                      />
                    </a>
                  )}
                  <figcaption className="mt-2 text-sm text-ink">
                    <strong>{f.meal}</strong> · {horaBR(f.created_at)}
                    {f.note && <span className="mt-0.5 block text-ink-soft">{f.note}</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
