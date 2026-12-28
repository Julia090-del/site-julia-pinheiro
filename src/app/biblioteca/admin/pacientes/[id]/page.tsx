import { buscarItens, buscarLista } from '@/lib/lista';
import ListaCompras from './ListaCompras';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import ShareAccess from '../ShareAccess';
import ResetPasswordButton from './ResetPasswordButton';
import DeleteAccessButton from './DeleteAccessButton';
import type { AnalysisResult, DescribedFood, ManualItemInput } from '@/lib/analise/types';

type SavedAnalysis = {
  id: string;
  created_at: string;
  model: string;
  had_photo: boolean;
  input: { describedFoods?: DescribedFood[]; drink?: string | null; manualItems?: ManualItemInput[] };
  result: AnalysisResult;
};

function range(min: number | undefined, max: number | undefined, unit: string) {
  if (min === undefined || max === undefined) return null;
  if (Math.round(min) === Math.round(max)) return null;
  return `${Math.round(min)}–${Math.round(max)} ${unit}`;
}

export default async function PacienteHistoricoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Paciente, ou a própria conta de admin (análises de teste).
  const { data: patient } = await supabase
    .from('profiles')
    .select('id, full_name, created_at, role')
    .eq('id', id)
    .single();

  if (patient && patient.role !== 'patient' && patient.id !== user?.id) notFound();

  if (!patient) notFound();

  // O e-mail fica no Auth e exige a chave secreta: só busca se quem está vendo é a administradora.
  let patientEmail = '';
  const { data: viewer } = await supabase.from('profiles').select('role').eq('id', user?.id ?? '').single();
  if (viewer?.role === 'admin' && patient.role === 'patient') {
    const { data: account } = await createAdminClient().auth.admin.getUserById(patient.id);
    patientEmail = account.user?.email ?? '';
  }

  const lista = viewer?.role === 'admin' ? await buscarLista(patient.id) : null;
  const itens = viewer?.role === 'admin' ? await buscarItens(patient.id) : '';

  const { data, error } = await supabase
    .from('meal_analyses')
    .select('id, created_at, model, had_photo, input, result')
    .eq('patient_id', id)
    .order('created_at', { ascending: false })
    .limit(100);

  const analyses = (data ?? []) as SavedAnalysis[];

  return (
    <div>
      <Link href="/biblioteca/admin/pacientes" className="botao-voltar mb-3">
        ← Voltar
      </Link>
      <h1 className="mb-1 mt-3 font-serif text-2xl text-green">{patient.full_name || 'Paciente'}</h1>
      <p className="mb-6 text-sm text-ink-soft">
        Histórico das análises de refeição ({analyses.length}
        {analyses.length === 100 ? '+, mostrando as 100 mais recentes' : ''}). A foto não fica salva — só o que
        a paciente informou e o resultado da IA.
      </p>

      <Link
        href={`/biblioteca/admin/pacientes/${patient.id}/plano`}
        className="focus-ring mb-6 inline-flex min-h-11 items-center rounded-full bg-green px-5 text-sm font-semibold text-cream"
      >
        Plano alimentar
      </Link>
      <Link
        href={`/biblioteca/admin/pacientes/${patient.id}/fotos`}
        className="focus-ring mb-6 ml-2 inline-flex min-h-11 items-center rounded-full border border-green px-5 text-sm font-semibold text-green"
      >
        Fotos das refeições
      </Link>

      {/* Só a administradora recebe o link do arquivo. */}
      {viewer?.role === 'admin' && <ListaCompras patientId={patient.id} url={lista?.url} itens={itens} />}

      {patientEmail && (
        <div className="mb-6">
          <p className="text-sm font-semibold text-green">Enviar mensagem de acesso</p>
          <p className="text-xs text-ink-soft">
            {patientEmail} · vai sem a senha. Para enviar com a senha, use &quot;Redefinir senha&quot;.
          </p>
          <ShareAccess name={patient.full_name ?? ''} email={patientEmail} />
        </div>
      )}

      {patient.role === 'patient' && <ResetPasswordButton patientId={patient.id} />}

      {error && (
        <div className="mb-6 rounded-xl border border-wine/20 bg-wine/5 px-5 py-4 text-sm text-wine-deep">
          Não foi possível carregar o histórico. Se esta for a primeira vez, rode o arquivo{' '}
          <code>supabase/2026-12-03-meal-analyses.sql</code> no Supabase (SQL Editor) para criar a tabela.
        </div>
      )}

      {!error && analyses.length === 0 && (
        <div className="rounded-2xl border border-black/10 bg-white px-5 py-8 text-center text-ink-soft">
          Nenhuma análise registrada ainda.
        </div>
      )}

      <div className="flex flex-col gap-4">
        {analyses.map((a) => {
          const totals = a.result?.totals;
          const totalRange = range(totals?.kcalMin, totals?.kcalMax, 'kcal');
          const foods = a.input?.describedFoods ?? [];
          const manual = a.input?.manualItems ?? [];
          return (
            <article key={a.id} className="rounded-2xl border border-black/10 bg-white p-5">
              <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-serif text-lg text-ink">
                  {new Date(a.created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                </h2>
                <span className="text-xs text-ink-soft/70">
                  {a.had_photo ? 'com foto' : 'sem foto'} · modelo {a.model}
                </span>
              </header>

              {(foods.length > 0 || a.input?.drink || manual.length > 0) && (
                <div className="mb-3 rounded-xl bg-cream/60 px-3.5 py-2.5 text-sm text-ink-soft">
                  <strong className="text-ink">A paciente informou:</strong>
                  {foods.length > 0 && <> {foods.map((f) => `${f.name} (${f.method})`).join(', ')}.</>}
                  {a.had_photo && (
                    <> Bebida: {a.input?.drink ? a.input.drink : 'não'}.</>
                  )}
                  {manual.length > 0 && (
                    <>
                      {' '}
                      Quantidades:{' '}
                      {manual
                        .map((m) =>
                          m.grams ? `${m.name} ${m.grams} g` : m.measure ? `${m.name} ${m.measure.qty} × ${m.measure.unit}` : m.name
                        )
                        .join(', ')}
                      .
                    </>
                  )}
                </div>
              )}

              <ul className="mb-3 divide-y divide-black/5 text-sm">
                {(a.result?.items ?? []).map((it) => {
                  const gr = range(it.gramsMin, it.gramsMax, 'g');
                  const kr = range(it.kcalMin, it.kcalMax, 'kcal');
                  return (
                    <li key={it.id} className="py-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-ink">
                          {it.name}
                          {it.state && <span className="text-ink-soft"> ({it.state})</span>}
                        </span>
                        <span className="text-ink-soft">
                          {Math.round(it.estimatedGrams)} g{gr ? ` (${gr})` : ''} · {Math.round(it.kcal)} kcal
                          {kr ? ` (${kr})` : ''}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-ink-soft/70">
                        {it.gramsSource === 'foto' ? 'peso estimado pela foto' : 'peso informado pela paciente'} ·
                        identificação {it.confidenceIdentification} · peso {it.confidenceWeight}
                      </div>
                      {(it.marginReasons?.length ?? 0) > 0 && (
                        <div className="mt-0.5 text-xs text-ink-soft">Margem: {it.marginReasons!.join('; ')}.</div>
                      )}
                      {it.notes && <div className="mt-0.5 text-xs text-ink-soft">{it.notes}</div>}
                    </li>
                  );
                })}
              </ul>

              {totals && (
                <p className="text-sm font-semibold text-green">
                  Total: {Math.round(totals.kcal)} kcal{totalRange ? ` (${totalRange})` : ''} · P{' '}
                  {Math.round(totals.proteinG)} g · C {Math.round(totals.carbsG)} g · G {Math.round(totals.fatG)} g
                </p>
              )}

              {(a.result?.uncertainNotes?.length ?? 0) > 0 && (
                <ul className="mt-2 list-disc pl-4 text-xs text-ink-soft">
                  {a.result.uncertainNotes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>

      {patient.role === 'patient' && (
        <DeleteAccessButton patientId={patient.id} name={patient.full_name || 'este paciente'} />
      )}
    </div>
  );
}
