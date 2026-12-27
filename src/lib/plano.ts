// Formato do plano alimentar guardado em public.meal_plans.data

export type ItemPlano = {
  alimento: string;
  gramas: number | null;
  medida: string; // ex.: "2 colheres de sopa"
};

export type Refeicao = {
  nome: string;
  horario: string;
  itens: ItemPlano[];
  observacao: string;
};

export type Plano = {
  refeicoes: Refeicao[];
  orientacoes: string;
};

const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Limpa o que vem do navegador antes de gravar: descarta linhas vazias e limita tamanhos.
export function limparPlano(valor: unknown): Plano {
  const bruto = (valor ?? {}) as Partial<Plano>;
  const refeicoes = (Array.isArray(bruto.refeicoes) ? bruto.refeicoes : []).slice(0, 12).map((r) => ({
    nome: texto(r?.nome, 60),
    horario: texto(r?.horario, 20),
    observacao: texto(r?.observacao, 600),
    itens: (Array.isArray(r?.itens) ? r.itens : [])
      .slice(0, 30)
      .map((i) => ({
        alimento: texto(i?.alimento, 120),
        gramas: typeof i?.gramas === 'number' && i.gramas > 0 && i.gramas <= 5000 ? i.gramas : null,
        medida: texto(i?.medida, 80),
      }))
      .filter((i) => i.alimento),
  }));
  return {
    refeicoes: refeicoes.filter((r) => r.nome && (r.itens.length > 0 || r.observacao)),
    orientacoes: texto(bruto.orientacoes, 2000),
  };
}
