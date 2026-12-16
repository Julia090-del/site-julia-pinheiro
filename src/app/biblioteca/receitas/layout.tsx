import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { canSeeRecipes } from '@/lib/receitas/access';

// Protege todas as páginas de receitas: quem não tem acesso volta para o início,
// mesmo que digite o endereço direto.
export default async function ReceitasLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/biblioteca/login');

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (!canSeeRecipes(profile?.role)) redirect('/biblioteca');

  return children;
}
