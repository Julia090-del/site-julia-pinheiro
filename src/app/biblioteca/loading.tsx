// Aparece na hora, enquanto o servidor busca os dados da página.
export default function Carregando() {
  return (
    <div role="status" className="flex min-h-[60vh] flex-col items-center justify-center gap-2 px-4">
      <p className="font-serif text-xl text-green">Área +eStratégia</p>
      <p className="animate-pulse text-sm text-ink-soft">Carregando…</p>
    </div>
  );
}
