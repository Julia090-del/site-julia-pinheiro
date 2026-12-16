// Quem pode ver a aba "Receitas".
// Enquanto as receitas estão em teste, só a nutricionista (admin) vê a aba.
// Para liberar para as pacientes, troque para `false` (e só então publique).
export const RECIPES_ADMIN_ONLY = true;

export function canSeeRecipes(role: string | null | undefined): boolean {
  return !RECIPES_ADMIN_ONLY || role === 'admin';
}
