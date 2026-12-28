// Lista de compras: o próprio PDF gerado no Nutrio, um por paciente, em um espaço PRIVADO.
import { createAdminClient } from '@/lib/supabase/admin';

export const BUCKET_LISTA = 'shopping-lists';
export const caminhoLista = (patientId: string) => `${patientId}/lista.pdf`;

// Link temporário (1 h) e data do envio; null se ainda não há lista. Use só no servidor.
export async function buscarLista(patientId: string) {
  const arquivos = createAdminClient().storage.from(BUCKET_LISTA);
  const { data } = await arquivos.list(patientId);
  const arquivo = data?.find((f) => f.name === 'lista.pdf');
  if (!arquivo) return null;
  const { data: link } = await arquivos.createSignedUrl(caminhoLista(patientId), 3600);
  return link ? { url: link.signedUrl, enviadaEm: arquivo.updated_at ?? arquivo.created_at ?? new Date().toISOString() } : null;
}
