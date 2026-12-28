'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getWhatsappLink } from '@/config/site';
import PasswordInput from '@/components/biblioteca/PasswordInput';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError('E-mail ou senha incorretos.');
      setLoading(false);
      return;
    }

    window.location.href = '/biblioteca';
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="w-full max-w-sm rounded-2xl border border-black/10 bg-white p-8 shadow-sm">
        <h1 className="mb-1 font-serif text-2xl text-green">Área +eStratégia</h1>
        <p className="mb-6 text-sm text-ink-soft">Sua nutrição estratégica, aplicada ao seu dia a dia.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
              E-mail
            </label>
            <input
              id="email"
              name="email"
              autoComplete="username"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="focus-ring rounded-lg border border-black/15 px-3 py-2.5 text-sm"
              placeholder="seuemail@exemplo.com"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Senha
            </label>
            <PasswordInput id="password" value={password} onChange={setPassword} />
          </div>

          {error && <p className="text-sm text-wine">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="focus-ring mt-2 rounded-full bg-green px-6 py-3 text-sm font-bold text-cream transition hover:bg-green-deep disabled:opacity-60"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>

          <a
            href={getWhatsappLink('senha')}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring text-center text-sm font-semibold text-green-deep hover:underline"
          >
            Esqueci minha senha
          </a>
          <a href="/privacidade" className="focus-ring text-center text-xs text-ink-soft underline">
            Aviso de privacidade
          </a>
        </form>
      </div>
    </main>
  );
}
