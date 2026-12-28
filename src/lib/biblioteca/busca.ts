// Busca da biblioteca: ignora maiúsculas e acentos e exige todas as palavras digitadas.
export const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const contemTudo = (textoNormalizado: string, busca: string) =>
  normalizar(busca)
    .split(/\s+/)
    .filter(Boolean)
    .every((palavra) => textoNormalizado.includes(palavra));

// Junta todos os textos de um conteúdo (ignora ícones, links e imagens).
export function juntarTextos(valor: unknown): string {
  if (typeof valor === 'string') return valor;
  if (Array.isArray(valor)) return valor.map(juntarTextos).join(' ');
  if (valor && typeof valor === 'object')
    return Object.entries(valor)
      .filter(([chave]) => !['icon', 'rowIcon', 'href', 'image', 'num', 'layout', 'slug'].includes(chave))
      .map(([, v]) => juntarTextos(v))
      .join(' ');
  return '';
}

export type IndiceBusca = {
  guias: Record<string, string>;
  receitas: { slug: string; guia: string; titulo: string; texto: string }[];
};
