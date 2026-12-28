'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

// Registra data e hora do aceite em app_metadata, que só o servidor consegue alterar.
export async function aceitarPrivacidadeAction(form: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/biblioteca/login');
  if (form.get('concordo') !== 'on') redirect('/aceite');

  const { error } = await createAdminClient().auth.admin.updateUserById(user.id, {
    app_metadata: { privacidade_aceita_em: new Date().toISOString() },
  });
  if (error) redirect('/aceite?erro=1');

  revalidatePath('/biblioteca', 'layout');
  redirect('/biblioteca');
}
