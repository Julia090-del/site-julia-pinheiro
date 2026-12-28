// Quem pode ver a aba "Receitas".
// Liberada para as pacientes. Com `true`, só a nutricionista (admin) vê a aba.
// Depois de trocar, é preciso publicar o site.
export const RECIPES_ADMIN_ONLY = false;

export function canSeeRecipes(role: string | null | undefined): boolean {
  return !RECIPES_ADMIN_ONLY || role === 'admin';
}
