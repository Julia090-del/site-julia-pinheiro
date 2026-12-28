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

// Lista escrita pela nutricionista (só os nomes dos produtos), para a paciente marcar no mercado.
export const BUCKET_ITENS = 'shopping-items';
export const caminhoItens = (patientId: string) => `${patientId}/itens.txt`;

export async function buscarItens(patientId: string): Promise<string> {
  const { data } = await createAdminClient().storage.from(BUCKET_ITENS).download(caminhoItens(patientId));
  return data ? data.text() : '';
}

export type GrupoLista = { nome: string; itens: string[] };

// Um produto por linha. Linha terminada em ":" vira o nome de um grupo.
export function lerItens(texto: string): GrupoLista[] {
  const grupos: GrupoLista[] = [];
  for (const bruta of texto.split('\n')) {
    const linha = bruta.trim().replace(/^[-•*☐□]+\s*/, '');
    if (!linha) continue;
    if (linha.endsWith(':')) {
      grupos.push({ nome: linha.slice(0, -1).trim(), itens: [] });
      continue;
    }
    if (!grupos.length) grupos.push({ nome: '', itens: [] });
    const grupo = grupos[grupos.length - 1];
    if (!grupo.itens.includes(linha)) grupo.itens.push(linha);
  }
  return grupos.filter((g) => g.itens.length);
}
