import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Plano } from '@/lib/plano';
import EditorPlano from './EditorPlano';

// A leitura do PDF pela IA pode demorar mais que o padrão.
export const maxDuration = 60;

// O acesso é restrito pelo layout de /biblioteca/admin.
export default async function PlanoDaPacientePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: patient } = await supabase.from('profiles').select('id, full_name').eq('id', id).single();
  if (!patient) notFound();

  const { data, error } = await supabase
    .from('meal_plans')
    .select('data, released')
    .eq('patient_id', id)
    .maybeSingle();

  return (
    <div>
      <Link href={`/biblioteca/admin/pacientes/${id}`} className="text-sm font-semibold text-green-deep hover:underline">
        ← {patient.full_name || 'Paciente'}
      </Link>
      <h1 className="mb-2 mt-3 font-serif text-2xl text-green">Plano alimentar</h1>

      {error ? (
        <p className="rounded-xl border border-wine/20 bg-wine/5 px-5 py-4 text-sm text-wine-deep">
          Falta preparar o banco: rode o arquivo <code>supabase/2026-12-27-meal-plans.sql</code> no Supabase (SQL
          Editor).
        </p>
      ) : (
        <EditorPlano patientId={id} plano={(data?.data as Plano) ?? null} liberado={data?.released ?? false} />
      )}
    </div>
  );
}
