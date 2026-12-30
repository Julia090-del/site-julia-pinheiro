'use client';

import { useMemo, useSyncExternalStore } from 'react';
import type { GrupoLista } from '@/lib/lista';

// As marcações ficam só no aparelho da própria pessoa (localStorage).
const EVENTO = 'lista-compras-mudou';

function assinar(avisar: () => void) {
  window.addEventListener(EVENTO, avisar);
  window.addEventListener('storage', avisar);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener('storage', avisar);
  };
}

function ler(chave: string) {
  try {
    return localStorage.getItem(chave) ?? '[]';
  } catch {
    return '[]';
  }
}

export default function Marcar({ chave, grupos }: { chave: string; grupos: GrupoLista[] }) {
  const salvo = useSyncExternalStore(assinar, () => ler(chave), () => '[]');
  const marcados = useMemo(() => {
    try {
      return new Set<string>(JSON.parse(salvo));
    } catch {
      return new Set<string>();
    }
  }, [salvo]);

  function gravar(novo: Set<string>) {
    try {
      localStorage.setItem(chave, JSON.stringify([...novo]));
    } catch {
      return;
    }
    window.dispatchEvent(new Event(EVENTO));
  }

  function alternar(id: string) {
    const novo = new Set(marcados);
    if (!novo.delete(id)) novo.add(id);
    gravar(novo);
  }

  return (
    <div>
      {grupos.map((grupo, g) => (
        <section key={g} className="mb-5">
          {grupo.nome && <h2 className="mb-1 font-serif text-lg text-green">{grupo.nome}</h2>}
          <ul>
            {grupo.itens.map((item) => {
              const id = `${grupo.nome}|${item}`;
              const marcado = marcados.has(id);
              return (
                <li key={id} className="border-b border-green/10">
                  <label className="flex min-h-12 cursor-pointer items-center gap-3 py-1">
                    <input
                      type="checkbox"
                      checked={marcado}
                      onChange={() => alternar(id)}
                      className="h-5 w-5 shrink-0 accent-green"
                    />
                    <span className={`text-base ${marcado ? 'text-ink-soft/60 line-through' : 'text-ink'}`}>{item}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {marcados.size > 0 && (
        <button
          type="button"
          onClick={() => gravar(new Set())}
          className="focus-ring inline-flex min-h-11 items-center text-sm font-semibold text-wine underline"
        >
          Desmarcar tudo
        </button>
      )}
    </div>
  );
}
