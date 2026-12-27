// Fotos das refeições: nome do espaço de arquivos e datas no horário do Brasil.
export const BUCKET_FOTOS = 'meal-photos';

const FUSO = 'America/Sao_Paulo';

export const horaBR = (iso: string) =>
  new Date(iso).toLocaleTimeString('pt-BR', { timeZone: FUSO, hour: '2-digit', minute: '2-digit' });

export const diaBR = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { timeZone: FUSO, weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });

// Instante em que o dia de hoje começou no Brasil (UTC-3, sem horário de verão).
export function inicioDeHoje() {
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO }).format(new Date());
  return new Date(`${hoje}T00:00:00-03:00`).toISOString();
}
