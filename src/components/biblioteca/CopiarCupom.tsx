'use client';

import { useState } from 'react';

export default function Copiar({ texto, rotulo }: { texto: string; rotulo: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      // Navegadores sem acesso à área de transferência: copia por um campo escondido.
      const campo = document.createElement('textarea');
      campo.value = texto;
      document.body.appendChild(campo);
      campo.select();
      document.execCommand('copy');
      campo.remove();
    }
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copiar}
      aria-live="polite"
      className="focus-ring min-h-11 flex-1 rounded-full bg-wine px-4 text-sm font-bold text-cream transition hover:bg-wine-deep"
    >
      {copiado ? 'Copiado!' : rotulo}
    </button>
  );
}
