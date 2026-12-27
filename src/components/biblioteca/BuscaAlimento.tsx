'use client';

import { useState } from 'react';

type Props = {
  id: string;
  grupos: { nome: string; itens: string[] }[];
  valor: string;
  aoEscolher: (nome: string) => void;
};

// Ignora acentos e maiúsculas: "feijao" encontra "Feijão".
const simplificar = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

// Campo em que a pessoa digita o nome do alimento ou escolhe na lista.
export default function BuscaAlimento({ id, grupos, valor, aoEscolher }: Props) {
  const [texto, setTexto] = useState(valor);
  const [aberto, setAberto] = useState(false);

  // Com um alimento já escolhido, a lista volta a mostrar tudo.
  const palavras = texto === valor ? [] : simplificar(texto).split(/\s+/).filter(Boolean);
  const achados = grupos
    .map((g) => ({ ...g, itens: g.itens.filter((n) => palavras.every((p) => simplificar(n).includes(p))) }))
    .filter((g) => g.itens.length > 0);

  function escolher(nome: string) {
    setTexto(nome);
    aoEscolher(nome);
    setAberto(false);
    (document.activeElement as HTMLElement | null)?.blur();
  }

  return (
    <div
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setAberto(false);
      }}
    >
      <input
        id={id}
        type="text"
        autoComplete="off"
        enterKeyHint="done"
        value={texto}
        placeholder="Digite o nome do alimento"
        onFocus={(e) => {
          setAberto(true);
          e.target.select();
        }}
        onClick={() => setAberto(true)}
        onChange={(e) => {
          setTexto(e.target.value);
          setAberto(true);
          if (valor) aoEscolher('');
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setAberto(false);
          if (e.key === 'Enter' && achados.length > 0 && palavras.length > 0) {
            e.preventDefault();
            escolher(achados[0].itens[0]);
          }
        }}
        className="focus-ring w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-base text-ink"
      />

      {aberto && (
        <div
          // Evita que o campo perca o foco antes do toque na opção
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-xl border border-black/10 bg-white py-1 shadow-lg"
        >
          {achados.length === 0 ? (
            <p className="px-4 py-3 text-sm text-ink-soft">Nenhum alimento com esse nome.</p>
          ) : (
            achados.map((g) => (
              <div key={g.nome}>
                <p className="px-4 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-wine">{g.nome}</p>
                {g.itens.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => escolher(n)}
                    className="focus-ring block min-h-11 w-full px-4 py-2 text-left text-[15px] text-ink hover:bg-cream-soft"
                  >
                    {n}
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
