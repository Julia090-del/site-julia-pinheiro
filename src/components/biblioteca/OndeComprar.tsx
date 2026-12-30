import CopiarCupom from '@/components/biblioteca/CopiarCupom';
import { CUPONS, PRODUTOS_POR_GUIA } from '@/lib/cupons';

// Dentro do guia de cada suplemento: onde comprar, com o cupom de cada marca.
export default function OndeComprar({ guia }: { guia: string }) {
  const marcas = PRODUTOS_POR_GUIA[guia];
  if (!marcas) return null;

  return (
    <section className="mt-6 flex flex-col gap-3">
      <div>
        <h2 className="font-serif text-xl text-wine">Onde comprar com cupom</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Copie o cupom e toque na opção para abrir na loja. Versões e estoque podem mudar. Antes de começar a
          suplementar, converse com a Júlia.
        </p>
      </div>
      {marcas.map((m) => {
        const cupom = CUPONS.find((c) => c.marca === m.marca)!;
        return (
          <div key={m.marca} className="rounded-2xl border border-black/10 bg-white p-4">
            <h3 className="mb-2 font-serif text-lg text-green">{m.marca}</h3>
            <div className="flex">
              <CopiarCupom texto={cupom.codigo} rotulo={`Copiar cupom ${cupom.codigo}`} />
            </div>
            {m.linhas.map((l) => (
              <div key={l.nome} className="mt-3">
                <h4 className="mb-1.5 text-sm font-semibold text-ink">{l.nome}</h4>
                <ul className="flex flex-wrap gap-1.5">
                  {l.sabores.map(([nome, link]) => (
                    <li key={nome}>
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-ring inline-flex min-h-9 items-center rounded-full border border-green/30 bg-cream/60 px-3 text-xs font-semibold text-green-deep"
                      >
                        {nome}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        );
      })}
    </section>
  );
}
