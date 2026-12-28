import { createAdminClient } from '@/lib/supabase/admin';

// Chamado uma vez por dia pela Vercel (ver vercel.json) para o banco gratuito não pausar por falta de uso.
// Só conta os guias: não devolve nenhum dado.
export async function GET() {
  const { error } = await createAdminClient().from('guides').select('id', { count: 'exact', head: true });
  return Response.json({ ok: !error }, { status: error ? 500 : 200 });
}
